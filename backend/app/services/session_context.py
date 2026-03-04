import json
from app.core.redis import redis_client
from app.core.config import settings

MAX_MESSAGES = 20
TTL_SECONDS = settings.SESSION_TTL_HOURS * 3600


def _key(room_id: str, user_id: str) -> str:
    return f"session:{room_id}:{user_id}"


async def get_session(room_id: str, user_id: str) -> list[dict]:
    key = _key(room_id, user_id)
    raw = await redis_client.get(key)
    if not raw:
        return []
    return json.loads(raw)


async def update_session(
    room_id: str, user_id: str, user_message: str, ai_response: str
):
    key = _key(room_id, user_id)
    messages = await get_session(room_id, user_id)
    messages.append({"role": "user", "content": user_message})
    messages.append({"role": "assistant", "content": ai_response})

    # Keep only last MAX_MESSAGES
    if len(messages) > MAX_MESSAGES:
        messages = messages[-MAX_MESSAGES:]

    await redis_client.set(key, json.dumps(messages), ex=TTL_SECONDS)


async def reset_session(room_id: str, user_id: str):
    key = _key(room_id, user_id)
    await redis_client.delete(key)
