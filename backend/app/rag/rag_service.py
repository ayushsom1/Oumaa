import time
from app.core.supabase import supabase
from app.core.openrouter import openrouter_client
from app.core.config import settings
from app.rag.vector_store import vector_store
from app.services.session_context import get_session, update_session

US_ROOM_CONTEXT_LIMIT = 30

DEFAULT_PROMPT = "You are a helpful assistant. Only answer questions based on the provided knowledge base context. If you cannot find relevant information in the context, say so honestly."


def _get_room_type(room_id: str) -> str | None:
    room = (
        supabase.table("rooms")
        .select("type")
        .eq("id", room_id)
        .single()
        .execute()
    )
    return room.data["type"] if room.data else None


def _get_us_room_context(room_id: str) -> list[dict]:
    """Fetch recent messages from ALL users in a Us Room (from DB, not Redis)."""
    result = (
        supabase.table("messages")
        .select("user_id, content, is_ai_response, profiles!messages_user_id_fkey(display_name)")
        .eq("room_id", room_id)
        .order("created_at", desc=True)
        .limit(US_ROOM_CONTEXT_LIMIT)
        .execute()
    )
    if not result.data:
        return []

    # Reverse to chronological order
    rows = list(reversed(result.data))
    messages = []
    for row in rows:
        if row["is_ai_response"]:
            messages.append({"role": "assistant", "content": row["content"]})
        else:
            name = "User"
            if row.get("profiles") and row["profiles"].get("display_name"):
                name = row["profiles"]["display_name"]
            messages.append({"role": "user", "content": f"{name}: {row['content']}"})
    return messages


def _get_system_prompt(room_id: str, room_type: str | None = None) -> str:
    # 1. Look up active prompt for this room type
    if room_type:
        result = (
            supabase.table("system_prompts")
            .select("prompt_text")
            .eq("room_type", room_type)
            .eq("is_active", True)
            .limit(1)
            .execute()
        )
        if result.data:
            return result.data[0]["prompt_text"]

    # 2. Fall back to global active prompt (room_type IS NULL)
    result = (
        supabase.table("system_prompts")
        .select("prompt_text")
        .is_("room_type", "null")
        .eq("is_active", True)
        .limit(1)
        .execute()
    )
    if result.data:
        return result.data[0]["prompt_text"]

    return DEFAULT_PROMPT


async def generate_response(
    room_id: str, user_id: str, user_message: str, save_messages: bool = True
) -> dict:
    start = time.time()

    # 1. Get room type for scoping prompts and KB
    room_type = _get_room_type(room_id)

    # 2. Get conversation context
    #    Me Room: per-user session from Redis
    #    Us Room: recent messages from ALL users in the room (from DB)
    if room_type == "us":
        session_messages = _get_us_room_context(room_id)
    else:
        session_messages = await get_session(room_id, user_id)

    # 3. Search knowledge base (scoped to room type)
    knowledge_chunks = await vector_store.search(user_message, room_type=room_type)
    context = "\n\n---\n\n".join(chunk["content"] for chunk in knowledge_chunks)

    # 4. Build messages with room-type system prompt
    system_prompt = _get_system_prompt(room_id, room_type=room_type)
    system_content = system_prompt
    if context:
        system_content += f"\n\n## Knowledge Base Context\n{context}"

    messages = [{"role": "system", "content": system_content}]
    messages.extend(session_messages)
    messages.append({"role": "user", "content": user_message})

    # 5. Call OpenRouter
    completion = await openrouter_client.chat.completions.create(
        model=settings.OPENROUTER_MODEL,
        messages=messages,
    )

    ai_response = completion.choices[0].message.content or ""
    tokens_used = completion.usage.total_tokens if completion.usage else 0
    elapsed_ms = int((time.time() - start) * 1000)

    # 6. Update session (skip for Us Room — context comes from DB)
    if room_type != "us":
        await update_session(room_id, user_id, user_message, ai_response)

    # 7. Save messages to Supabase (skip when caller handles persistence)
    if save_messages:
        supabase.table("messages").insert(
            [
                {
                    "room_id": room_id,
                    "user_id": user_id,
                    "content": user_message,
                    "is_ai_response": False,
                },
                {
                    "room_id": room_id,
                    "user_id": None,
                    "content": ai_response,
                    "is_ai_response": True,
                    "ai_model_used": settings.OPENROUTER_MODEL,
                    "ai_tokens_used": tokens_used,
                    "response_time_ms": elapsed_ms,
                },
            ]
        ).execute()

    return {
        "response": ai_response,
        "model": settings.OPENROUTER_MODEL,
        "tokens_used": tokens_used,
        "response_time_ms": elapsed_ms,
    }
