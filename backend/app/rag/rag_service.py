import asyncio
import logging
import time
from app.core.supabase import supabase
from app.core.openrouter import openrouter_client
from app.core.config import settings
from app.core import cache
from app.rag.vector_store import vector_store
from app.services.session_context import get_session, update_session

logger = logging.getLogger("rag_service")
logger.setLevel(logging.DEBUG)

US_ROOM_CONTEXT_LIMIT = 30

DEFAULT_PROMPT = "You are a helpful assistant. Only answer questions based on the provided knowledge base context. If you cannot find relevant information in the context, say so honestly."


def _get_room_type(room_id: str) -> str | None:
    cache_key = f"room_type:{room_id}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached
    room = (
        supabase.table("rooms")
        .select("type")
        .eq("id", room_id)
        .single()
        .execute()
    )
    result = room.data["type"] if room.data else None
    if result:
        cache.set(cache_key, result, ttl=600)  # Room type never changes
    return result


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
    cache_key = f"sys_prompt:{room_type or 'global'}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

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
            cache.set(cache_key, result.data[0]["prompt_text"], ttl=600)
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
        cache.set(cache_key, result.data[0]["prompt_text"], ttl=600)
        return result.data[0]["prompt_text"]

    return DEFAULT_PROMPT


async def generate_response(
    room_id: str, user_id: str, user_message: str, save_messages: bool = True
) -> dict:
    start = time.time()

    # 1. Get room type for scoping prompts and KB
    room_type = _get_room_type(room_id)

    # 2. Run context retrieval and knowledge search in parallel
    async def _get_context():
        if room_type == "us":
            return _get_us_room_context(room_id)
        return await get_session(room_id, user_id)

    session_messages, knowledge_chunks = await asyncio.gather(
        _get_context(),
        vector_store.search(user_message, room_type=room_type),
    )
    context = "\n\n---\n\n".join(chunk["content"] for chunk in knowledge_chunks)

    # 3. Build messages with room-type system prompt (cached)
    system_prompt = _get_system_prompt(room_id, room_type=room_type)
    system_content = system_prompt
    if context:
        system_content += f"\n\n## Knowledge Base Context\n{context}"

    messages = [{"role": "system", "content": system_content}]
    messages.extend(session_messages)
    messages.append({"role": "user", "content": user_message})

    # ── DEBUG LOGS ──
    print("=" * 60)
    print(f"[generate_response] Room: {room_id} | Type: {room_type}")
    print(f"[SYSTEM PROMPT] ({len(system_prompt)} chars): {system_prompt[:200]}...")
    print(f"[KNOWLEDGE CHUNKS] Found {len(knowledge_chunks)} chunks")
    for i, chunk in enumerate(knowledge_chunks):
        print(f"  Chunk {i+1} (similarity={chunk.get('similarity', 'N/A')}): {chunk['content'][:100]}...")
    print(f"[SESSION HISTORY] {len(session_messages)} messages in context")
    print(f"[USER MESSAGE] {user_message}")
    print(f"[TOTAL MESSAGES TO AI] {len(messages)} messages")
    print(f"[FULL PAYLOAD] {messages}")
    print("=" * 60)

    # 5. Call OpenRouter
    completion = await openrouter_client.chat.completions.create(
        model=settings.OPENROUTER_MODEL,
        messages=messages,
    )

    ai_response = completion.choices[0].message.content or ""
    tokens_used = completion.usage.total_tokens if completion.usage else 0
    elapsed_ms = int((time.time() - start) * 1000)

    # 6. Fire-and-forget: update session + save messages in background
    # These are non-critical for the response — don't make users wait
    async def _persist():
        try:
            if room_type != "us":
                await update_session(room_id, user_id, user_message, ai_response)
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
        except Exception:
            pass  # Analytics — best-effort

    asyncio.create_task(_persist())

    return {
        "response": ai_response,
        "model": settings.OPENROUTER_MODEL,
        "tokens_used": tokens_used,
        "response_time_ms": elapsed_ms,
    }


async def generate_response_stream(
    room_id: str, user_id: str, user_message: str
):
    """Stream AI response token-by-token via SSE. Users see first token in ~200ms
    instead of waiting 3-5s for the full response."""
    start = time.time()
    room_type = _get_room_type(room_id)

    async def _get_context():
        if room_type == "us":
            return _get_us_room_context(room_id)
        return await get_session(room_id, user_id)

    session_messages, knowledge_chunks = await asyncio.gather(
        _get_context(),
        vector_store.search(user_message, room_type=room_type),
    )
    context = "\n\n---\n\n".join(chunk["content"] for chunk in knowledge_chunks)

    system_prompt = _get_system_prompt(room_id, room_type=room_type)
    system_content = system_prompt
    if context:
        system_content += f"\n\n## Knowledge Base Context\n{context}"

    messages = [{"role": "system", "content": system_content}]
    messages.extend(session_messages)
    messages.append({"role": "user", "content": user_message})

    # ── DEBUG LOGS ──
    print("=" * 60)
    print(f"[generate_response_stream] Room: {room_id} | Type: {room_type}")
    print(f"[SYSTEM PROMPT] ({len(system_prompt)} chars): {system_prompt[:200]}...")
    print(f"[KNOWLEDGE CHUNKS] Found {len(knowledge_chunks)} chunks")
    for i, chunk in enumerate(knowledge_chunks):
        print(f"  Chunk {i+1} (similarity={chunk.get('similarity', 'N/A')}): {chunk['content'][:100]}...")
    print(f"[SESSION HISTORY] {len(session_messages)} messages in context")
    print(f"[USER MESSAGE] {user_message}")
    print(f"[TOTAL MESSAGES TO AI] {len(messages)} messages")
    print(f"[FULL PAYLOAD] {messages}")
    print("=" * 60)

    # Stream from OpenRouter
    stream = await openrouter_client.chat.completions.create(
        model=settings.OPENROUTER_MODEL,
        messages=messages,
        stream=True,
    )

    full_response = []

    async for chunk in stream:
        delta = chunk.choices[0].delta if chunk.choices else None
        if delta and delta.content:
            full_response.append(delta.content)
            yield delta.content

    # After streaming completes, persist in background
    ai_response = "".join(full_response)
    elapsed_ms = int((time.time() - start) * 1000)

    async def _persist():
        try:
            if room_type != "us":
                await update_session(room_id, user_id, user_message, ai_response)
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
                        "response_time_ms": elapsed_ms,
                    },
                ]
            ).execute()
        except Exception:
            pass

    asyncio.create_task(_persist())
