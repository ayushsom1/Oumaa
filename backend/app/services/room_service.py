from app.core.supabase import supabase


class RoomService:
    def get_user_rooms(self, user_id: str) -> list[dict]:
        result = (
            supabase.table("room_members")
            .select("room_id, role, rooms(*)")
            .eq("user_id", user_id)
            .execute()
        )
        rooms = []
        for membership in result.data:
            room = membership["rooms"]
            room["my_role"] = membership["role"]
            rooms.append(room)
        return rooms

    def get_room(self, room_id: str, user_id: str) -> dict | None:
        membership = (
            supabase.table("room_members")
            .select("role")
            .eq("room_id", room_id)
            .eq("user_id", user_id)
            .maybe_single()
            .execute()
        )
        if not membership or not membership.data:
            return None

        room = (
            supabase.table("rooms")
            .select("*")
            .eq("id", room_id)
            .single()
            .execute()
        )
        room_data = room.data
        room_data["my_role"] = membership.data["role"]
        return room_data

    def get_room_members(self, room_id: str) -> list[dict]:
        result = (
            supabase.table("room_members")
            .select("user_id, role, profiles(display_name, email, avatar_url)")
            .eq("room_id", room_id)
            .execute()
        )
        return result.data

    def get_or_create_room(
        self, room_type: str, user_id: str
    ) -> dict:
        """Get existing room of this type for the user, or create one. One room per type per user."""
        default_names = {"me": "My AI Chat", "us": "Group Chat", "coach": "Coaching Session"}

        # Direct query: find room of this type owned by user (much faster than fetching all rooms)
        existing = (
            supabase.table("rooms")
            .select("*, room_members!inner(role)")
            .eq("room_members.user_id", user_id)
            .eq("room_members.role", "owner")
            .eq("type", room_type)
            .eq("status", "active")
            .maybe_single()
            .execute()
        )
        if existing and existing.data:
            room = existing.data
            room.pop("room_members", None)
            room["my_role"] = "owner"
            return room

        # Create new room — unique constraint on (created_by, type) prevents duplicates
        try:
            room = (
                supabase.table("rooms")
                .insert(
                    {
                        "type": room_type,
                        "name": default_names.get(room_type, "Chat Room"),
                        "created_by": user_id,
                    }
                )
                .execute()
            )
        except Exception:
            # Race condition: another request already created the room, fetch it
            existing = (
                supabase.table("rooms")
                .select("*")
                .eq("created_by", user_id)
                .eq("type", room_type)
                .eq("status", "active")
                .single()
                .execute()
            )
            room_data = existing.data
            room_data["my_role"] = "owner"
            return room_data

        room_data = room.data[0]

        supabase.table("room_members").insert(
            {"room_id": room_data["id"], "user_id": user_id, "role": "owner"}
        ).execute()

        room_data["my_role"] = "owner"
        return room_data

    def is_member(self, room_id: str, user_id: str) -> bool:
        result = (
            supabase.table("room_members")
            .select("room_id")
            .eq("room_id", room_id)
            .eq("user_id", user_id)
            .maybe_single()
            .execute()
        )
        return result is not None and result.data is not None

    def invite_member(self, room_id: str, invited_by: str, email: str) -> dict:
        import secrets
        from datetime import datetime, timedelta, timezone

        # Us Room: only ONE invite allowed (owner + 1 guest max)
        members = (
            supabase.table("room_members")
            .select("user_id")
            .eq("room_id", room_id)
            .execute()
        )
        if members.data and len(members.data) >= 2:
            raise ValueError("This room already has a guest. Only one person can be invited.")

        # Check for any existing pending/accepted invite (only one allowed)
        any_invite = (
            supabase.table("room_invitations")
            .select("id, status")
            .eq("room_id", room_id)
            .in_("status", ["pending", "accepted"])
            .execute()
        )
        if any_invite.data and len(any_invite.data) > 0:
            raise ValueError("An invitation has already been sent for this room. Only one person can be invited.")

        # Check if user is already a member
        target_user_id = None
        profile_result = (
            supabase.table("profiles")
            .select("id")
            .eq("email", email)
            .execute()
        )
        if profile_result.data and len(profile_result.data) > 0:
            target_user_id = profile_result.data[0]["id"]
            member_result = (
                supabase.table("room_members")
                .select("room_id")
                .eq("room_id", room_id)
                .eq("user_id", target_user_id)
                .execute()
            )
            if member_result.data and len(member_result.data) > 0:
                raise ValueError("User is already a member of this room")

        token = secrets.token_urlsafe(32)
        expires = datetime.now(timezone.utc) + timedelta(days=7)

        result = (
            supabase.table("room_invitations")
            .insert(
                {
                    "room_id": room_id,
                    "invited_by": invited_by,
                    "invited_email": email,
                    "token": token,
                    "expires_at": expires.isoformat(),
                }
            )
            .execute()
        )
        invitation = result.data[0]
        invitation["target_user_id"] = target_user_id
        return invitation

    def get_pending_invitations(self, email: str) -> list[dict]:
        from datetime import datetime, timezone

        result = (
            supabase.table("room_invitations")
            .select("*, rooms(id, type, name)")
            .eq("invited_email", email)
            .eq("status", "pending")
            .execute()
        )
        now = datetime.now(timezone.utc).isoformat()
        return [inv for inv in result.data if inv["expires_at"] > now]

    def accept_invitation(self, token: str, user_id: str, user_email: str) -> dict:
        from datetime import datetime, timezone

        invitation = (
            supabase.table("room_invitations")
            .select("*, rooms(id, type, name)")
            .eq("token", token)
            .eq("status", "pending")
            .maybe_single()
            .execute()
        )
        if not invitation.data:
            raise ValueError("Invitation not found or already used")

        inv = invitation.data
        if inv["invited_email"].lower() != user_email.lower():
            raise ValueError("This invitation is for a different email")

        now = datetime.now(timezone.utc).isoformat()
        if inv["expires_at"] < now:
            raise ValueError("Invitation has expired")

        # Add user to room
        supabase.table("room_members").insert(
            {"room_id": inv["room_id"], "user_id": user_id, "role": "member"}
        ).execute()

        # Mark invitation as accepted
        supabase.table("room_invitations").update(
            {"status": "accepted"}
        ).eq("id", inv["id"]).execute()

        return inv["rooms"]

    def cancel_invitation(self, invitation_id: str, room_id: str, user_id: str):
        """Cancel a pending invitation. Only room owner can cancel."""
        # Verify user is room owner
        membership = (
            supabase.table("room_members")
            .select("role")
            .eq("room_id", room_id)
            .eq("user_id", user_id)
            .maybe_single()
            .execute()
        )
        if not membership or not membership.data or membership.data["role"] != "owner":
            raise ValueError("Only the room owner can cancel invitations")

        # Verify invitation exists and belongs to this room
        invitation = (
            supabase.table("room_invitations")
            .select("id, status")
            .eq("id", invitation_id)
            .eq("room_id", room_id)
            .maybe_single()
            .execute()
        )
        if not invitation or not invitation.data:
            raise ValueError("Invitation not found")
        if invitation.data["status"] not in ("pending", "accepted"):
            raise ValueError("Invitation is already cancelled or expired")

        supabase.table("room_invitations").update(
            {"status": "cancelled"}
        ).eq("id", invitation_id).execute()

        return {"status": "cancelled", "id": invitation_id}

    def get_room_invitations(self, room_id: str) -> list[dict]:
        result = (
            supabase.table("room_invitations")
            .select("id, invited_email, status, created_at, expires_at")
            .eq("room_id", room_id)
            .order("created_at", desc=True)
            .execute()
        )
        return result.data


room_service = RoomService()
