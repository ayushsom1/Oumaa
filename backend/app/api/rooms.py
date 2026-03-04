import asyncio
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.api.deps import get_current_user, require_admin, verify_token
from app.services.room_service import room_service
from app.services.subscription_service import subscription_service
from app.services.ws_manager import event_manager, user_event_manager
from app.rag.rag_service import generate_response
from app.services.session_context import get_session, reset_session
from app.core.supabase import supabase

limiter = Limiter(key_func=get_remote_address)

router = APIRouter(prefix="/rooms", tags=["rooms"])


@router.get("")
async def list_rooms(user: dict = Depends(get_current_user)):
    return room_service.get_user_rooms(user["id"])


def _check_subscription(user_id: str, room_type: str):
    """Check if user has active subscription for this room type. Admins bypass."""
    if not subscription_service.has_active_subscription(user_id, room_type):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Active subscription required for {room_type} rooms",
        )


@router.post("/enter/{room_type}")
async def enter_room(
    room_type: str,
    user: dict = Depends(get_current_user),
):
    """Get or create the user's single room of this type. One room per type per user."""
    if room_type not in ("me", "us", "coach"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid room type")
    if user["role"] != "admin":
        _check_subscription(user["id"], room_type)
    return room_service.get_or_create_room(room_type, user["id"])


@router.get("/invitations/pending")
async def my_pending_invitations(user: dict = Depends(get_current_user)):
    return room_service.get_pending_invitations(user["email"])


class AcceptInviteRequest(BaseModel):
    token: str


@router.post("/invitations/accept")
async def accept_invitation(
    body: AcceptInviteRequest, user: dict = Depends(get_current_user)
):
    try:
        room = room_service.accept_invitation(body.token, user["id"], user["email"])
        return {"status": "accepted", "room": room}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/notifications/stream")
async def notification_stream(request: Request, token: str = ""):
    """SSE endpoint for user-level notifications (invitations, etc.).
    Auth via query param since EventSource can't set headers."""
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token required")
    user = verify_token(token)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    queue = user_event_manager.subscribe(user["id"])

    async def generate():
        try:
            while True:
                if await request.is_disconnected():
                    break
                try:
                    data = await asyncio.wait_for(queue.get(), timeout=30)
                    yield f"data: {data}\n\n"
                except asyncio.TimeoutError:
                    yield ": heartbeat\n\n"
        finally:
            user_event_manager.unsubscribe(user["id"], queue)

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/admin/all")
async def list_all_rooms(user: dict = Depends(require_admin)):
    """Admin endpoint: list all rooms with system prompts and owner info."""
    result = (
        supabase.table("rooms")
        .select("id, type, name, system_prompt, status, created_at, profiles!rooms_created_by_fkey(display_name, email)")
        .order("created_at", desc=True)
        .execute()
    )
    # Flatten owner info
    for room in result.data:
        profile = room.pop("profiles", None)
        room["owner_name"] = profile.get("display_name") if profile else None
        room["owner_email"] = profile.get("email") if profile else None
    return result.data


@router.get("/{room_id}")
async def get_room(room_id: str, user: dict = Depends(get_current_user)):
    room = room_service.get_room(room_id, user["id"])
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")
    # Check subscription for non-admin users who are the room owner
    # Invited members (non-owner) don't need their own subscription
    if user["role"] != "admin" and room.get("my_role") == "owner":
        if not subscription_service.has_active_subscription(user["id"], room["type"]):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Active subscription required for {room['type']} rooms",
            )
    return room


@router.get("/{room_id}/members")
async def get_room_members(room_id: str, user: dict = Depends(get_current_user)):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    return room_service.get_room_members(room_id)


class UpdateSystemPromptRequest(BaseModel):
    prompt_text: str


@router.get("/admin/system-prompts")
async def list_system_prompts(user: dict = Depends(require_admin)):
    """Return the active system prompt for each room type."""
    result = (
        supabase.table("system_prompts")
        .select("id, name, prompt_text, room_type, is_active, version, created_at")
        .eq("is_active", True)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data


@router.put("/admin/system-prompts/{room_type}")
async def upsert_system_prompt(
    room_type: str, body: UpdateSystemPromptRequest, user: dict = Depends(require_admin)
):
    """Upsert the active system prompt for a room type (me, us, coach)."""
    if room_type not in ("me", "us", "coach"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid room type")

    # Check if an active prompt already exists for this room type
    existing = (
        supabase.table("system_prompts")
        .select("id")
        .eq("room_type", room_type)
        .eq("is_active", True)
        .maybe_single()
        .execute()
    )

    if existing and existing.data:
        # Update existing
        supabase.table("system_prompts").update(
            {"prompt_text": body.prompt_text}
        ).eq("id", existing.data["id"]).execute()
    else:
        # Insert new
        supabase.table("system_prompts").insert(
            {
                "name": f"{room_type.title()} Room Prompt",
                "prompt_text": body.prompt_text,
                "room_type": room_type,
                "is_active": True,
            }
        ).execute()

    return {"status": "updated", "room_type": room_type}


class InviteRequest(BaseModel):
    email: str


@router.post("/us/{room_id}/invite")
async def invite_to_room(
    room_id: str, body: InviteRequest, user: dict = Depends(get_current_user)
):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    try:
        invitation = room_service.invite_member(room_id, user["id"], body.email)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    # Push real-time notification to invited user if they exist
    target_user_id = invitation.pop("target_user_id", None)
    if target_user_id:
        # Fetch room name for the notification
        room = supabase.table("rooms").select("name").eq("id", room_id).maybe_single().execute()
        room_name = room.data["name"] if room.data else "Room"
        await user_event_manager.send_to_user(target_user_id, {
            "type": "invitation_received",
            "invitation": {
                "id": invitation["id"],
                "token": invitation["token"],
                "room_id": room_id,
                "room_name": room_name,
                "inviter_email": user.get("email", "Someone"),
            },
        })

    return invitation


@router.get("/us/{room_id}/invitations")
async def list_room_invitations(
    room_id: str, user: dict = Depends(get_current_user)
):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    return room_service.get_room_invitations(room_id)


# =============================================
# Me Room Chat (REST - AI always responds)
# =============================================


class MessageRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=4000)


@router.post("/me/{room_id}/messages")
@limiter.limit("20/minute")
async def send_me_room_message(
    request: Request, room_id: str, body: MessageRequest, user: dict = Depends(get_current_user)
):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    result = await generate_response(room_id, user["id"], body.content)
    return result


@router.post("/me/{room_id}/new-chat")
async def new_me_room_chat(room_id: str, user: dict = Depends(get_current_user)):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    await reset_session(room_id, user["id"])
    return {"status": "session_reset"}


@router.get("/me/{room_id}/session")
async def get_me_room_session(room_id: str, user: dict = Depends(get_current_user)):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    messages = await get_session(room_id, user["id"])
    return {"messages": messages}


@router.post("/me/{room_id}/end-session")
async def end_me_room_session(room_id: str, user: dict = Depends(get_current_user)):
    """Clear session when user leaves the chat window."""
    await reset_session(room_id, user["id"])
    return {"status": "session_cleared"}


# =============================================
# Us Room (SSE + REST)
# =============================================


@router.get("/us/{room_id}/stream")
async def us_room_stream(room_id: str, request: Request, token: str = ""):
    """SSE endpoint — streams new messages in real time.
    Auth via query param since EventSource can't set headers."""
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token required")
    user = verify_token(token)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")

    # Get user display name and membership role
    profile = supabase.table("profiles").select("display_name").eq("id", user["id"]).maybe_single().execute()
    user_name = profile.data["display_name"] if profile.data else user.get("email", "User")
    user_info = {"id": user["id"], "email": user.get("email"), "name": user_name}

    membership = (
        supabase.table("room_members")
        .select("role")
        .eq("room_id", room_id)
        .eq("user_id", user["id"])
        .maybe_single()
        .execute()
    )
    is_owner = membership.data and membership.data["role"] == "owner"

    queue = event_manager.subscribe(room_id, user_info)

    # Broadcast that this user joined
    await event_manager.broadcast(room_id, {
        "type": "user_joined",
        "user": user_info,
        "connected_users": event_manager.get_online_users(room_id),
    })

    async def generate():
        try:
            while True:
                if await request.is_disconnected():
                    break
                try:
                    data = await asyncio.wait_for(queue.get(), timeout=30)
                    yield f"data: {data}\n\n"
                except asyncio.TimeoutError:
                    yield ": heartbeat\n\n"
        finally:
            event_manager.unsubscribe(room_id, queue)

            # Remove non-owner members when they disconnect
            if not is_owner:
                supabase.table("room_members").delete().eq(
                    "room_id", room_id
                ).eq("user_id", user["id"]).execute()
                # Also clear any pending invitations for this user
                supabase.table("room_invitations").update(
                    {"status": "expired"}
                ).eq("room_id", room_id).eq("invited_email", user.get("email")).eq("status", "accepted").execute()

            # Broadcast updated user list
            await event_manager.broadcast(room_id, {
                "type": "user_left",
                "user": user_info,
                "connected_users": event_manager.get_online_users(room_id),
            })

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/us/{room_id}/leave")
async def leave_us_room(room_id: str, user: dict = Depends(get_current_user)):
    """Explicitly remove a non-owner member from a Us Room."""
    membership = (
        supabase.table("room_members")
        .select("role")
        .eq("room_id", room_id)
        .eq("user_id", user["id"])
        .maybe_single()
        .execute()
    )
    if not membership or not membership.data:
        return {"status": "not_a_member"}
    if membership.data["role"] == "owner":
        return {"status": "owner_cannot_leave"}

    supabase.table("room_members").delete().eq(
        "room_id", room_id
    ).eq("user_id", user["id"]).execute()

    # Expire accepted invitations for this user
    supabase.table("room_invitations").update(
        {"status": "expired"}
    ).eq("room_id", room_id).eq("invited_email", user.get("email")).eq("status", "accepted").execute()

    return {"status": "left"}


@router.get("/us/{room_id}/messages")
async def get_us_room_messages(room_id: str, user: dict = Depends(get_current_user)):
    """Fetch existing messages for a Us Room."""
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    result = (
        supabase.table("messages")
        .select("id, room_id, user_id, content, is_ai_response, created_at")
        .eq("room_id", room_id)
        .order("created_at", desc=False)
        .limit(100)
        .execute()
    )
    return result.data



# =============================================
# Coach Room Chat (REST - AI always responds, separate system prompt)
# =============================================


@router.post("/coach/{room_id}/messages")
@limiter.limit("20/minute")
async def send_coach_room_message(
    request: Request, room_id: str, body: MessageRequest, user: dict = Depends(get_current_user)
):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    result = await generate_response(room_id, user["id"], body.content)
    return result


@router.post("/coach/{room_id}/new-chat")
async def new_coach_room_chat(room_id: str, user: dict = Depends(get_current_user)):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    await reset_session(room_id, user["id"])
    return {"status": "session_reset"}


@router.get("/coach/{room_id}/session")
async def get_coach_room_session(room_id: str, user: dict = Depends(get_current_user)):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")
    messages = await get_session(room_id, user["id"])
    return {"messages": messages}


@router.post("/coach/{room_id}/end-session")
async def end_coach_room_session(room_id: str, user: dict = Depends(get_current_user)):
    """Clear session when user leaves the coach chat window."""
    await reset_session(room_id, user["id"])
    return {"status": "session_cleared"}


@router.post("/us/{room_id}/message")
@limiter.limit("30/minute")
async def send_us_room_message(
    request: Request, room_id: str, body: MessageRequest, user: dict = Depends(get_current_user)
):
    if not room_service.is_member(room_id, user["id"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member")

    # Save user message
    saved = supabase.table("messages").insert(
        {
            "room_id": room_id,
            "user_id": user["id"],
            "content": body.content,
            "is_ai_response": False,
        }
    ).execute()

    user_msg = saved.data[0] if saved.data else None

    # Broadcast to all SSE subscribers in the room
    if user_msg:
        await event_manager.broadcast(room_id, {"type": "new_message", "message": user_msg})

    result = {"status": "sent", "message": user_msg, "ai_response": None}

    # Check for @ai mention
    if "@ai" in body.content.lower():
        # Notify all users that AI is thinking
        await event_manager.broadcast(room_id, {"type": "ai_thinking", "thinking": True})

        ai_result = await generate_response(
            room_id, user["id"], body.content, save_messages=False
        )
        # Save AI response as a message
        ai_saved = supabase.table("messages").insert(
            {
                "room_id": room_id,
                "user_id": None,
                "content": ai_result["response"],
                "is_ai_response": True,
                "ai_model_used": ai_result.get("model"),
                "ai_tokens_used": ai_result.get("tokens_used"),
                "response_time_ms": ai_result.get("response_time_ms"),
            }
        ).execute()
        ai_msg = ai_saved.data[0] if ai_saved.data else None
        # Broadcast AI response to all SSE subscribers
        if ai_msg:
            await event_manager.broadcast(room_id, {"type": "new_message", "message": ai_msg})
        result["ai_response"] = ai_result

    return result
