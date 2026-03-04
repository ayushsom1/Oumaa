import asyncio
import json


class RoomEventManager:
    """Manages SSE subscribers per room using asyncio Queues."""

    def __init__(self):
        # room_id -> list of (queue, user_info)
        self.rooms: dict[str, list[tuple[asyncio.Queue, dict]]] = {}

    def subscribe(self, room_id: str, user: dict) -> asyncio.Queue:
        queue: asyncio.Queue = asyncio.Queue()
        if room_id not in self.rooms:
            self.rooms[room_id] = []
        self.rooms[room_id].append((queue, user))
        return queue

    def unsubscribe(self, room_id: str, queue: asyncio.Queue):
        if room_id in self.rooms:
            self.rooms[room_id] = [(q, u) for q, u in self.rooms[room_id] if q is not queue]
            if not self.rooms[room_id]:
                del self.rooms[room_id]

    def get_online_users(self, room_id: str) -> list[dict]:
        """Get deduplicated list of currently connected users in a room."""
        if room_id not in self.rooms:
            return []
        seen = set()
        users = []
        for _, user in self.rooms[room_id]:
            if user["id"] not in seen:
                seen.add(user["id"])
                users.append({"id": user["id"], "email": user.get("email"), "name": user.get("name")})
        return users

    async def broadcast(self, room_id: str, message: dict):
        """Send a message to all subscribers in a room."""
        if room_id not in self.rooms:
            return
        data = json.dumps(message)
        for queue, _ in self.rooms[room_id]:
            try:
                queue.put_nowait(data)
            except asyncio.QueueFull:
                pass  # skip slow consumers


event_manager = RoomEventManager()


class UserEventManager:
    """Manages per-user SSE subscribers for notifications (invitations, etc.)."""

    def __init__(self):
        self.users: dict[str, list[asyncio.Queue]] = {}

    def subscribe(self, user_id: str) -> asyncio.Queue:
        queue: asyncio.Queue = asyncio.Queue()
        if user_id not in self.users:
            self.users[user_id] = []
        self.users[user_id].append(queue)
        return queue

    def unsubscribe(self, user_id: str, queue: asyncio.Queue):
        if user_id in self.users:
            self.users[user_id] = [q for q in self.users[user_id] if q is not queue]
            if not self.users[user_id]:
                del self.users[user_id]

    async def send_to_user(self, user_id: str, message: dict):
        """Push a message to all active connections for a user."""
        if user_id not in self.users:
            return
        data = json.dumps(message)
        for queue in self.users[user_id]:
            try:
                queue.put_nowait(data)
            except asyncio.QueueFull:
                pass


user_event_manager = UserEventManager()
