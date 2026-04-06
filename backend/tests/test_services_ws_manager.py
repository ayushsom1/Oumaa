"""Tests for app.services.ws_manager — SSE event managers."""

import asyncio
import json

from app.services.ws_manager import RoomEventManager, UserEventManager


class TestRoomEventManagerSubscribe:
    """Test RoomEventManager.subscribe()."""

    def test_subscribe_returns_queue(self):
        mgr = RoomEventManager()
        queue = mgr.subscribe("room-1", {"id": "u1", "email": "a@b.com"})
        assert isinstance(queue, asyncio.Queue)

    def test_subscribe_adds_to_room(self):
        mgr = RoomEventManager()
        mgr.subscribe("room-1", {"id": "u1"})
        assert "room-1" in mgr.rooms
        assert len(mgr.rooms["room-1"]) == 1

    def test_multiple_subscribers(self):
        mgr = RoomEventManager()
        mgr.subscribe("room-1", {"id": "u1"})
        mgr.subscribe("room-1", {"id": "u2"})
        assert len(mgr.rooms["room-1"]) == 2


class TestRoomEventManagerUnsubscribe:
    """Test RoomEventManager.unsubscribe()."""

    def test_unsubscribe_removes_queue(self):
        mgr = RoomEventManager()
        q = mgr.subscribe("room-1", {"id": "u1"})
        mgr.unsubscribe("room-1", q)
        assert "room-1" not in mgr.rooms  # Room cleaned up when empty

    def test_unsubscribe_keeps_other_subscribers(self):
        mgr = RoomEventManager()
        q1 = mgr.subscribe("room-1", {"id": "u1"})
        q2 = mgr.subscribe("room-1", {"id": "u2"})
        mgr.unsubscribe("room-1", q1)
        assert len(mgr.rooms["room-1"]) == 1

    def test_unsubscribe_nonexistent_room_no_error(self):
        mgr = RoomEventManager()
        q = asyncio.Queue()
        mgr.unsubscribe("nonexistent", q)  # Should not raise


class TestRoomEventManagerGetOnlineUsers:
    """Test RoomEventManager.get_online_users()."""

    def test_returns_empty_for_no_room(self):
        mgr = RoomEventManager()
        assert mgr.get_online_users("no-room") == []

    def test_returns_connected_users(self):
        mgr = RoomEventManager()
        mgr.subscribe("room-1", {"id": "u1", "email": "a@b.com", "name": "Alice"})
        mgr.subscribe("room-1", {"id": "u2", "email": "b@c.com", "name": "Bob"})
        users = mgr.get_online_users("room-1")
        assert len(users) == 2
        assert users[0]["id"] == "u1"
        assert users[1]["id"] == "u2"

    def test_deduplicates_same_user(self):
        mgr = RoomEventManager()
        mgr.subscribe("room-1", {"id": "u1", "email": "a@b.com"})
        mgr.subscribe(
            "room-1", {"id": "u1", "email": "a@b.com"}
        )  # Same user, two connections
        users = mgr.get_online_users("room-1")
        assert len(users) == 1


class TestRoomEventManagerBroadcast:
    """Test RoomEventManager.broadcast()."""

    async def test_broadcast_sends_to_all_subscribers(self):
        mgr = RoomEventManager()
        q1 = mgr.subscribe("room-1", {"id": "u1"})
        q2 = mgr.subscribe("room-1", {"id": "u2"})
        await mgr.broadcast("room-1", {"type": "test", "data": "hello"})
        msg1 = json.loads(q1.get_nowait())
        msg2 = json.loads(q2.get_nowait())
        assert msg1["type"] == "test"
        assert msg2["data"] == "hello"

    async def test_broadcast_to_empty_room_no_error(self):
        mgr = RoomEventManager()
        await mgr.broadcast("nonexistent", {"type": "test"})  # Should not raise

    async def test_broadcast_skips_full_queues(self):
        mgr = RoomEventManager()
        q = mgr.subscribe("room-1", {"id": "u1"})
        # Fill the queue to capacity (default maxsize=0 means unlimited, so this won't actually trigger)
        # But we can set a finite queue manually
        finite_q = asyncio.Queue(maxsize=1)
        mgr.rooms["room-2"] = [(finite_q, {"id": "u1"})]
        await finite_q.put("filler")
        await mgr.broadcast("room-2", {"type": "test"})  # Should not raise


class TestUserEventManagerSubscribe:
    """Test UserEventManager.subscribe()."""

    def test_subscribe_returns_queue(self):
        mgr = UserEventManager()
        queue = mgr.subscribe("user-1")
        assert isinstance(queue, asyncio.Queue)

    def test_subscribe_adds_to_user(self):
        mgr = UserEventManager()
        mgr.subscribe("user-1")
        assert "user-1" in mgr.users


class TestUserEventManagerUnsubscribe:
    """Test UserEventManager.unsubscribe()."""

    def test_unsubscribe_removes_queue(self):
        mgr = UserEventManager()
        q = mgr.subscribe("user-1")
        mgr.unsubscribe("user-1", q)
        assert "user-1" not in mgr.users

    def test_unsubscribe_nonexistent_no_error(self):
        mgr = UserEventManager()
        mgr.unsubscribe("nouser", asyncio.Queue())


class TestUserEventManagerSendToUser:
    """Test UserEventManager.send_to_user()."""

    async def test_sends_message_to_user_queues(self):
        mgr = UserEventManager()
        q1 = mgr.subscribe("user-1")
        q2 = mgr.subscribe("user-1")
        await mgr.send_to_user(
            "user-1", {"type": "invitation_received", "data": "test"}
        )
        msg1 = json.loads(q1.get_nowait())
        msg2 = json.loads(q2.get_nowait())
        assert msg1["type"] == "invitation_received"
        assert msg2["type"] == "invitation_received"

    async def test_send_to_nonexistent_user_no_error(self):
        mgr = UserEventManager()
        await mgr.send_to_user("nouser", {"type": "test"})  # Should not raise
