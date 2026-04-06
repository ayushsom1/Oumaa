"""Tests for app.services.room_service — Room CRUD and invitations.

Uses patch to isolate supabase calls per test.
"""

from unittest.mock import MagicMock, patch
from tests.conftest import (
    SAMPLE_USER,
    SAMPLE_ROOM_ME,
)


def _mock_chain(data=None, data_is_none=False):
    """Create a fresh mock chain that returns given data on .execute()."""
    chain = MagicMock()
    result = MagicMock()
    if data_is_none:
        result.data = None
    else:
        result.data = data if data is not None else []
    result.count = len(result.data) if isinstance(result.data, list) else 0
    chain.execute.return_value = result
    chain.select.return_value = chain
    chain.insert.return_value = chain
    chain.update.return_value = chain
    chain.delete.return_value = chain
    chain.eq.return_value = chain
    chain.in_.return_value = chain
    chain.is_.return_value = chain
    chain.order.return_value = chain
    chain.limit.return_value = chain
    chain.range.return_value = chain
    chain.single.return_value = chain
    chain.maybe_single.return_value = chain
    return chain


class TestGetUserRooms:
    def test_returns_rooms_with_role(self):
        room_data = [
            {
                "room_id": "room-1",
                "role": "owner",
                "rooms": {
                    "id": "room-1",
                    "type": "me",
                    "name": "Chat",
                    "status": "active",
                },
            }
        ]
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data=room_data)
            from app.services.room_service import RoomService

            result = RoomService().get_user_rooms("user-1")
            assert len(result) == 1
            assert result[0]["my_role"] == "owner"

    def test_returns_empty_for_no_rooms(self):
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data=[])
            from app.services.room_service import RoomService

            assert RoomService().get_user_rooms("user-1") == []


class TestGetRoom:
    def test_returns_none_when_not_member(self):
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data_is_none=True)
            from app.services.room_service import RoomService

            assert RoomService().get_room("room-1", "user-1") is None

    def test_returns_room_with_role(self):
        membership_chain = _mock_chain(data={"role": "owner"})
        room_chain = _mock_chain(data=SAMPLE_ROOM_ME.copy())
        call_count = [0]

        def table_side_effect(name):
            call_count[0] += 1
            if call_count[0] == 1:
                return membership_chain
            return room_chain

        with patch("app.services.room_service.supabase") as sb:
            sb.table.side_effect = table_side_effect
            from app.services.room_service import RoomService

            result = RoomService().get_room(SAMPLE_ROOM_ME["id"], SAMPLE_USER["id"])
            assert result is not None
            assert result["my_role"] == "owner"


class TestIsMember:
    def test_returns_true_when_member(self):
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data={"room_id": "room-1"})
            from app.services.room_service import RoomService

            assert RoomService().is_member("room-1", "user-1") is True

    def test_returns_false_when_not_member(self):
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data_is_none=True)
            from app.services.room_service import RoomService

            assert RoomService().is_member("room-1", "user-1") is False


class TestGetOrCreateRoom:
    def test_returns_existing_room(self):
        room = SAMPLE_ROOM_ME.copy()
        room["room_members"] = [{"role": "owner"}]
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data=room)
            from app.services.room_service import RoomService

            result = RoomService().get_or_create_room("me", SAMPLE_USER["id"])
            assert result["type"] == "me"
            assert result["my_role"] == "owner"
            assert "room_members" not in result


class TestInviteMember:
    def test_raises_when_room_full(self):
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(
                data=[{"user_id": "u1"}, {"user_id": "u2"}]
            )
            from app.services.room_service import RoomService

            try:
                RoomService().invite_member("room-1", "user-1", "new@test.com")
                assert False, "Should raise"
            except ValueError as e:
                assert "already has a guest" in str(e)

    def test_raises_when_invite_already_exists(self):
        call_count = [0]

        def table_side_effect(name):
            call_count[0] += 1
            if call_count[0] == 1:
                return _mock_chain(data=[{"user_id": "u1"}])  # members (1 only)
            return _mock_chain(
                data=[{"id": "inv-1", "status": "pending"}]
            )  # existing invite

        with patch("app.services.room_service.supabase") as sb:
            sb.table.side_effect = table_side_effect
            from app.services.room_service import RoomService

            try:
                RoomService().invite_member("room-1", "user-1", "new@test.com")
                assert False, "Should raise"
            except ValueError as e:
                assert "already been sent" in str(e)


class TestGetPendingInvitations:
    def test_returns_non_expired(self):
        inv = {
            "id": "inv-1",
            "invited_email": "test@test.com",
            "status": "pending",
            "expires_at": "2099-12-31T00:00:00+00:00",
            "rooms": {"id": "room-1", "type": "us", "name": "Chat"},
        }
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data=[inv])
            from app.services.room_service import RoomService

            result = RoomService().get_pending_invitations("test@test.com")
            assert len(result) == 1

    def test_filters_expired(self):
        inv = {
            "id": "inv-1",
            "invited_email": "test@test.com",
            "status": "pending",
            "expires_at": "2020-01-01T00:00:00+00:00",
            "rooms": {"id": "room-1", "type": "us", "name": "Chat"},
        }
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data=[inv])
            from app.services.room_service import RoomService

            result = RoomService().get_pending_invitations("test@test.com")
            assert len(result) == 0


class TestAcceptInvitation:
    def test_raises_when_not_found(self):
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data_is_none=True)
            from app.services.room_service import RoomService

            try:
                RoomService().accept_invitation("bad-token", "user-1", "a@b.com")
                assert False
            except ValueError as e:
                assert "not found" in str(e)


class TestCancelInvitation:
    def test_raises_when_not_owner(self):
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data={"role": "member"})
            from app.services.room_service import RoomService

            try:
                RoomService().cancel_invitation("inv-1", "room-1", "user-1")
                assert False
            except ValueError as e:
                assert "owner" in str(e)


class TestGetRoomInvitations:
    def test_returns_invitations(self):
        invs = [
            {
                "id": "inv-1",
                "invited_email": "a@b.com",
                "status": "pending",
                "created_at": "2025-01-01",
                "expires_at": "2025-01-08",
            }
        ]
        with patch("app.services.room_service.supabase") as sb:
            sb.table.return_value = _mock_chain(data=invs)
            from app.services.room_service import RoomService

            result = RoomService().get_room_invitations("room-1")
            assert len(result) == 1
