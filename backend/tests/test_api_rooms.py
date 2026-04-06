"""Tests for app.api.rooms — Room CRUD, chat, invitations, admin endpoints.

These tests patch service-level functions directly instead of relying on
deep Supabase mock chains, which makes them more robust and readable.
"""

from unittest.mock import MagicMock, patch, AsyncMock
from tests.conftest import (
    SAMPLE_USER,
    SAMPLE_ADMIN,
    SAMPLE_ROOM_ME,
    SAMPLE_ROOM_US,
    SAMPLE_ROOM_COACH,
    SAMPLE_MESSAGE,
    configure_supabase_chain,
    make_supabase_response,
)


class TestListRooms:
    """Test GET /api/v1/rooms."""

    async def test_returns_user_rooms(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.get_user_rooms.return_value = [SAMPLE_ROOM_ME]
            response = await client.get("/api/v1/rooms")
            assert response.status_code == 200
            data = response.json()
            assert len(data) == 1
            assert data[0]["type"] == "me"

    async def test_returns_empty_list(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.get_user_rooms.return_value = []
            response = await client.get("/api/v1/rooms")
            assert response.status_code == 200
            assert response.json() == []

    async def test_requires_auth(self, client):
        response = await client.get("/api/v1/rooms")
        assert response.status_code in (401, 403)


class TestEnterRoom:
    """Test POST /api/v1/rooms/enter/{room_type}."""

    async def test_enter_me_room(self, client, auth_user):
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.subscription_service") as mock_ss,
        ):
            mock_ss.has_active_subscription.return_value = True
            mock_rs.get_or_create_room.return_value = SAMPLE_ROOM_ME
            response = await client.post("/api/v1/rooms/enter/me")
            assert response.status_code == 200
            assert response.json()["type"] == "me"

    async def test_enter_us_room(self, client, auth_user):
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.subscription_service") as mock_ss,
        ):
            mock_ss.has_active_subscription.return_value = True
            mock_rs.get_or_create_room.return_value = SAMPLE_ROOM_US
            response = await client.post("/api/v1/rooms/enter/us")
            assert response.status_code == 200

    async def test_invalid_room_type(self, client, auth_user):
        response = await client.post("/api/v1/rooms/enter/invalid")
        assert response.status_code == 400

    async def test_requires_subscription_for_us_room(self, client, auth_user):
        with patch("app.api.rooms.subscription_service") as mock_ss:
            mock_ss.has_active_subscription.return_value = False
            response = await client.post("/api/v1/rooms/enter/us")
            assert response.status_code == 403

    async def test_requires_subscription_for_coach_room(self, client, auth_user):
        with patch("app.api.rooms.subscription_service") as mock_ss:
            mock_ss.has_active_subscription.return_value = False
            response = await client.post("/api/v1/rooms/enter/coach")
            assert response.status_code == 403

    async def test_admin_bypasses_subscription(self, client, auth_admin):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.get_or_create_room.return_value = SAMPLE_ROOM_US
            response = await client.post("/api/v1/rooms/enter/us")
            assert response.status_code == 200


class TestGetRoom:
    """Test GET /api/v1/rooms/{room_id}."""

    async def test_returns_room(self, client, auth_user):
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.subscription_service") as mock_ss,
        ):
            mock_rs.get_room.return_value = SAMPLE_ROOM_ME
            mock_ss.has_active_subscription.return_value = True
            response = await client.get(f"/api/v1/rooms/{SAMPLE_ROOM_ME['id']}")
            assert response.status_code == 200
            assert response.json()["type"] == "me"

    async def test_returns_404_when_not_member(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.get_room.return_value = None
            response = await client.get("/api/v1/rooms/nonexistent")
            assert response.status_code == 404

    async def test_owner_needs_subscription(self, client, auth_user):
        room = SAMPLE_ROOM_US.copy()
        room["my_role"] = "owner"
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.subscription_service") as mock_ss,
        ):
            mock_rs.get_room.return_value = room
            mock_ss.has_active_subscription.return_value = False
            response = await client.get(f"/api/v1/rooms/{room['id']}")
            assert response.status_code == 403

    async def test_invited_member_no_subscription_needed(self, client, auth_user):
        room = SAMPLE_ROOM_US.copy()
        room["my_role"] = "member"
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.get_room.return_value = room
            response = await client.get(f"/api/v1/rooms/{room['id']}")
            assert response.status_code == 200


class TestGetRoomMembers:
    """Test GET /api/v1/rooms/{room_id}/members."""

    async def test_returns_members(self, client, auth_user):
        members = [
            {
                "user_id": SAMPLE_USER["id"],
                "role": "owner",
                "profiles": {"display_name": "Test"},
            }
        ]
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.is_member.return_value = True
            mock_rs.get_room_members.return_value = members
            response = await client.get(f"/api/v1/rooms/{SAMPLE_ROOM_ME['id']}/members")
            assert response.status_code == 200
            assert len(response.json()) == 1

    async def test_returns_403_when_not_member(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.is_member.return_value = False
            response = await client.get("/api/v1/rooms/room-1/members")
            assert response.status_code == 403


class TestMeRoomMessages:
    """Test Me Room chat endpoints."""

    async def test_send_message_requires_membership(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.is_member.return_value = False
            response = await client.post(
                "/api/v1/rooms/me/room-1/messages",
                json={"content": "Hello"},
            )
            assert response.status_code == 403

    async def test_send_message_success(self, client, auth_user):
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch(
                "app.api.rooms.generate_response", new_callable=AsyncMock
            ) as mock_gen,
        ):
            mock_rs.is_member.return_value = True
            mock_gen.return_value = {
                "response": "AI response",
                "model": "test",
                "tokens_used": 10,
                "response_time_ms": 100,
            }
            response = await client.post(
                "/api/v1/rooms/me/room-1/messages",
                json={"content": "Hello AI"},
            )
            assert response.status_code == 200
            assert response.json()["response"] == "AI response"

    async def test_new_chat_resets_session(self, client, auth_user):
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.reset_session", new_callable=AsyncMock) as mock_reset,
        ):
            mock_rs.is_member.return_value = True
            response = await client.post(
                f"/api/v1/rooms/me/{SAMPLE_ROOM_ME['id']}/new-chat"
            )
            assert response.status_code == 200
            assert response.json()["status"] == "session_reset"
            mock_reset.assert_called_once()

    async def test_get_session(self, client, auth_user):
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.get_session", new_callable=AsyncMock) as mock_get,
        ):
            mock_rs.is_member.return_value = True
            mock_get.return_value = [{"role": "user", "content": "Hi"}]
            response = await client.get(
                f"/api/v1/rooms/me/{SAMPLE_ROOM_ME['id']}/session"
            )
            assert response.status_code == 200
            data = response.json()
            assert len(data["messages"]) == 1

    async def test_end_session(self, client, auth_user):
        with patch("app.api.rooms.reset_session", new_callable=AsyncMock) as mock_reset:
            response = await client.post(
                f"/api/v1/rooms/me/{SAMPLE_ROOM_ME['id']}/end-session"
            )
            assert response.status_code == 200
            assert response.json()["status"] == "session_cleared"

    async def test_rejects_empty_message(self, client, auth_user):
        response = await client.post(
            "/api/v1/rooms/me/room-1/messages",
            json={"content": ""},
        )
        assert response.status_code == 422  # Validation error


class TestCoachRoomMessages:
    """Test Coach Room chat endpoints."""

    async def test_new_coach_chat_resets_session(self, client, auth_user):
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.reset_session", new_callable=AsyncMock) as mock_reset,
        ):
            mock_rs.is_member.return_value = True
            response = await client.post(
                f"/api/v1/rooms/coach/{SAMPLE_ROOM_COACH['id']}/new-chat"
            )
            assert response.status_code == 200
            assert response.json()["status"] == "session_reset"

    async def test_get_coach_session(self, client, auth_user):
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.get_session", new_callable=AsyncMock) as mock_get,
        ):
            mock_rs.is_member.return_value = True
            mock_get.return_value = []
            response = await client.get(
                f"/api/v1/rooms/coach/{SAMPLE_ROOM_COACH['id']}/session"
            )
            assert response.status_code == 200

    async def test_end_coach_session(self, client, auth_user):
        with patch("app.api.rooms.reset_session", new_callable=AsyncMock):
            response = await client.post(
                f"/api/v1/rooms/coach/{SAMPLE_ROOM_COACH['id']}/end-session"
            )
            assert response.status_code == 200

    async def test_send_message_requires_membership(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.is_member.return_value = False
            response = await client.post(
                "/api/v1/rooms/coach/room-1/messages",
                json={"content": "Help me"},
            )
            assert response.status_code == 403


class TestUsRoomMessages:
    """Test Us Room message endpoints."""

    async def test_get_us_room_messages(self, client, auth_user, mock_supabase):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.is_member.return_value = True
            mock_supabase.execute.return_value = make_supabase_response(
                data=[SAMPLE_MESSAGE]
            )
            response = await client.get(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/messages"
            )
            assert response.status_code == 200

    async def test_get_us_messages_requires_membership(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.is_member.return_value = False
            response = await client.get("/api/v1/rooms/us/room-1/messages")
            assert response.status_code == 403

    async def test_send_us_message(self, client, auth_user, mock_supabase):
        saved_msg = SAMPLE_MESSAGE.copy()
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.event_manager") as mock_em,
        ):
            mock_rs.is_member.return_value = True
            mock_supabase.execute.return_value = make_supabase_response(
                data=[saved_msg]
            )
            mock_em.broadcast = AsyncMock()
            response = await client.post(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/message",
                json={"content": "Hello group"},
            )
            assert response.status_code == 200
            assert response.json()["status"] == "sent"

    async def test_send_us_message_with_ai_mention(
        self, client, auth_user, mock_supabase
    ):
        saved_msg = SAMPLE_MESSAGE.copy()
        ai_result = {
            "response": "AI says hi",
            "model": "test",
            "tokens_used": 5,
            "response_time_ms": 50,
        }
        ai_msg = {"id": "ai-msg", "content": "AI says hi", "is_ai_response": True}
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.api.rooms.event_manager") as mock_em,
            patch(
                "app.api.rooms.generate_response", new_callable=AsyncMock
            ) as mock_gen,
        ):
            mock_rs.is_member.return_value = True
            mock_supabase.execute.return_value = make_supabase_response(
                data=[saved_msg]
            )
            mock_em.broadcast = AsyncMock()
            mock_gen.return_value = ai_result
            response = await client.post(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/message",
                json={"content": "Hey @ai what do you think?"},
            )
            assert response.status_code == 200
            data = response.json()
            assert data["ai_response"] is not None


class TestUsRoomInvitations:
    """Test Us Room invitation endpoints."""

    async def test_invite_requires_membership(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.is_member.return_value = False
            response = await client.post(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/invite",
                json={"email": "friend@test.com"},
            )
            assert response.status_code == 403

    async def test_invite_success(self, client, auth_user, mock_supabase):
        inv = {
            "id": "inv-1",
            "token": "tok-abc",
            "room_id": SAMPLE_ROOM_US["id"],
            "invited_email": "friend@test.com",
            "target_user_id": None,
        }
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.services.email_service.resend"),
            patch("app.api.rooms.settings") as mock_settings,
        ):
            mock_settings.FRONTEND_URL = "http://localhost:3000"
            mock_rs.is_member.return_value = True
            mock_rs.invite_member.return_value = inv.copy()
            response = await client.post(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/invite",
                json={"email": "friend@test.com"},
            )
            assert response.status_code == 200

    async def test_invite_sends_notification_to_existing_user(
        self,
        client,
        auth_user,
    ):
        inv = {
            "id": "inv-1",
            "token": "tok-abc",
            "room_id": SAMPLE_ROOM_US["id"],
            "invited_email": "existing@test.com",
            "target_user_id": "target-user-123",
        }
        mock_sb = MagicMock()
        chain = MagicMock()
        chain.execute.return_value = make_supabase_response(data={"name": "Chat"})
        chain.select.return_value = chain
        chain.eq.return_value = chain
        chain.maybe_single.return_value = chain
        mock_sb.table.return_value = chain
        with (
            patch("app.api.rooms.room_service") as mock_rs,
            patch("app.services.email_service.resend"),
            patch("app.api.rooms.user_event_manager") as mock_uem,
            patch("app.api.rooms.supabase", mock_sb),
            patch("app.api.rooms.settings") as mock_settings,
        ):
            mock_settings.FRONTEND_URL = "http://localhost:3000"
            mock_rs.is_member.return_value = True
            mock_rs.invite_member.return_value = inv.copy()
            mock_uem.send_to_user = AsyncMock()
            response = await client.post(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/invite",
                json={"email": "existing@test.com"},
            )
            assert response.status_code == 200
            mock_uem.send_to_user.assert_called_once()

    async def test_list_invitations(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.is_member.return_value = True
            mock_rs.get_room_invitations.return_value = []
            response = await client.get(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/invitations"
            )
            assert response.status_code == 200

    async def test_cancel_invitation(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.cancel_invitation.return_value = {
                "status": "cancelled",
                "id": "inv-1",
            }
            response = await client.delete(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/invitations/inv-1"
            )
            assert response.status_code == 200

    async def test_cancel_invitation_error(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.cancel_invitation.side_effect = ValueError(
                "Only the room owner can cancel invitations"
            )
            response = await client.delete(
                f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/invitations/inv-1"
            )
            assert response.status_code == 400


class TestPendingInvitations:
    """Test GET /api/v1/rooms/invitations/pending."""

    async def test_returns_pending_invitations(self, client, auth_user):
        inv = {
            "id": "inv-1",
            "invited_email": SAMPLE_USER["email"],
            "status": "pending",
            "expires_at": "2099-12-31T00:00:00+00:00",
            "rooms": {"id": "room-1", "type": "us", "name": "Chat"},
        }
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.get_pending_invitations.return_value = [inv]
            response = await client.get("/api/v1/rooms/invitations/pending")
            assert response.status_code == 200
            assert len(response.json()) == 1

    async def test_requires_auth(self, client):
        response = await client.get("/api/v1/rooms/invitations/pending")
        assert response.status_code in (401, 403)


class TestAcceptInvitation:
    """Test POST /api/v1/rooms/invitations/accept."""

    async def test_accept_success(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.accept_invitation.return_value = {
                "id": "room-1",
                "type": "us",
                "name": "Chat",
            }
            response = await client.post(
                "/api/v1/rooms/invitations/accept",
                json={"token": "valid-token"},
            )
            assert response.status_code == 200
            assert response.json()["status"] == "accepted"

    async def test_accept_invalid_token(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.accept_invitation.side_effect = ValueError(
                "Invitation not found or already used"
            )
            response = await client.post(
                "/api/v1/rooms/invitations/accept",
                json={"token": "bad-token"},
            )
            assert response.status_code == 400

    async def test_requires_auth(self, client):
        response = await client.post(
            "/api/v1/rooms/invitations/accept",
            json={"token": "some-token"},
        )
        assert response.status_code in (401, 403)


class TestUsRoomLeave:
    """Test POST /api/v1/rooms/us/{room_id}/leave."""

    async def test_owner_cannot_leave(self, client, auth_user, mock_supabase):
        mock_supabase.execute.return_value = make_supabase_response(
            data={"role": "owner"}
        )
        response = await client.post(f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/leave")
        assert response.status_code == 200
        assert response.json()["status"] == "owner_cannot_leave"

    async def test_member_can_leave(self, client, auth_user, mock_supabase):
        mock_supabase.execute.return_value = make_supabase_response(
            data={"role": "member"}
        )
        response = await client.post(f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/leave")
        assert response.status_code == 200
        assert response.json()["status"] == "left"

    async def test_non_member_status(self, client, auth_user, mock_supabase):
        mock_supabase.execute.return_value = make_supabase_response(data=None)
        mock_supabase.execute.return_value.data = None
        response = await client.post(f"/api/v1/rooms/us/{SAMPLE_ROOM_US['id']}/leave")
        assert response.status_code == 200
        assert response.json()["status"] == "not_a_member"


class TestAdminListAllRooms:
    """Test GET /api/v1/rooms/admin/all."""

    async def test_requires_admin(self, client, auth_user):
        response = await client.get("/api/v1/rooms/admin/all")
        assert response.status_code == 403

    async def test_returns_all_rooms(self, client, auth_admin, mock_supabase):
        rooms = [
            {
                "id": "r1",
                "type": "me",
                "name": "Chat",
                "system_prompt": None,
                "status": "active",
                "created_at": "2025-01-01T00:00:00Z",
                "profiles": {"display_name": "Admin", "email": "a@b.com"},
            },
        ]
        configure_supabase_chain(mock_supabase, data=rooms)
        response = await client.get("/api/v1/rooms/admin/all")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["owner_name"] == "Admin"


class TestAdminListUsers:
    """Test GET /api/v1/rooms/admin/users."""

    async def test_requires_admin(self, client, auth_user):
        response = await client.get("/api/v1/rooms/admin/users")
        assert response.status_code == 403

    async def test_returns_paginated_users(self, client, auth_admin, mock_supabase):
        users = [
            {
                "id": "u1",
                "email": "a@b.com",
                "display_name": "A",
                "role": "user",
                "avatar_url": None,
                "created_at": "2025-01-01T00:00:00Z",
            }
        ]
        mock_supabase.execute.side_effect = [
            make_supabase_response(data=users, count=1),  # Count query
            make_supabase_response(data=users),  # Users query
            make_supabase_response(data=[]),  # Subscriptions query
        ]
        response = await client.get("/api/v1/rooms/admin/users")
        assert response.status_code == 200
        data = response.json()
        assert "users" in data
        assert "total" in data


class TestAdminUpdateUserRole:
    """Test PUT /api/v1/rooms/admin/users/{user_id}/role."""

    async def test_requires_admin(self, client, auth_user):
        response = await client.put(
            "/api/v1/rooms/admin/users/user-1/role",
            json={"role": "admin"},
        )
        assert response.status_code == 403

    async def test_updates_role(self, client, auth_admin, mock_supabase):
        response = await client.put(
            "/api/v1/rooms/admin/users/user-1/role",
            json={"role": "admin"},
        )
        assert response.status_code == 200
        assert response.json()["role"] == "admin"

    async def test_rejects_invalid_role(self, client, auth_admin):
        response = await client.put(
            "/api/v1/rooms/admin/users/user-1/role",
            json={"role": "superadmin"},
        )
        assert response.status_code == 400


class TestAdminSystemPrompts:
    """Test system prompt admin endpoints."""

    async def test_list_prompts_requires_admin(self, client, auth_user):
        response = await client.get("/api/v1/rooms/admin/system-prompts")
        assert response.status_code == 403

    async def test_list_prompts(self, client, auth_admin, mock_supabase):
        prompts = [
            {
                "id": "p1",
                "name": "Me Prompt",
                "prompt_text": "You are...",
                "room_type": "me",
                "is_active": True,
                "version": 1,
                "created_at": "2025-01-01",
            }
        ]
        configure_supabase_chain(mock_supabase, data=prompts)
        response = await client.get("/api/v1/rooms/admin/system-prompts")
        assert response.status_code == 200

    async def test_upsert_new_prompt(self, client, auth_admin, mock_supabase):
        mock_supabase.execute.side_effect = [
            make_supabase_response(data=None),  # No existing prompt
            make_supabase_response(data=[]),  # Insert
        ]
        mock_supabase.execute.return_value.data = None
        response = await client.put(
            "/api/v1/rooms/admin/system-prompts/me",
            json={"prompt_text": "New prompt"},
        )
        assert response.status_code == 200
        assert response.json()["room_type"] == "me"

    async def test_upsert_invalid_room_type(self, client, auth_admin):
        response = await client.put(
            "/api/v1/rooms/admin/system-prompts/invalid",
            json={"prompt_text": "test"},
        )
        assert response.status_code == 400


class TestAdminAnalytics:
    """Test GET /api/v1/rooms/admin/analytics/messages."""

    async def test_requires_admin(self, client, auth_user):
        response = await client.get("/api/v1/rooms/admin/analytics/messages")
        assert response.status_code == 403

    async def test_returns_analytics(self, client, auth_admin, mock_supabase):
        msgs = [
            {
                "id": "m1",
                "room_id": "r1",
                "user_id": SAMPLE_USER["id"],
                "content": "Hello",
                "is_ai_response": False,
                "ai_model_used": None,
                "ai_tokens_used": None,
                "response_time_ms": None,
                "created_at": "2025-01-01",
                "rooms": {"type": "me", "name": "Chat"},
            }
        ]
        mock_supabase.execute.side_effect = [
            make_supabase_response(data=msgs, count=1),
            make_supabase_response(
                data=[
                    {
                        "id": SAMPLE_USER["id"],
                        "email": "a@b.com",
                        "display_name": "User",
                    }
                ]
            ),
        ]
        response = await client.get("/api/v1/rooms/admin/analytics/messages")
        assert response.status_code == 200
        data = response.json()
        assert "messages" in data
        assert "total" in data
