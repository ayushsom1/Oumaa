"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore, type InvitationNotification } from "@/lib/store";
import { api } from "@/lib/api";

function Toast({ invitation }: { invitation: InvitationNotification }) {
  const router = useRouter();
  const removeNotification = useAppStore((s) => s.removeNotification);
  const [accepting, setAccepting] = useState(false);

  async function handleAccept() {
    setAccepting(true);
    try {
      await api.post<{ status: string; room: { id: string } }>(
        "/api/v1/rooms/invitations/accept",
        { token: invitation.token }
      );
      removeNotification(invitation.id);
      router.push(`/rooms/${invitation.room_id}`);
    } catch {
      setAccepting(false);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 w-80 animate-in slide-in-from-bottom-2">
      <p className="text-sm font-medium text-gray-900 mb-1">Room Invitation</p>
      <p className="text-xs text-gray-500 mb-3">
        <span className="font-medium text-gray-700">{invitation.inviter_email}</span>{" "}
        invited you to{" "}
        <span className="font-medium text-gray-700">{invitation.room_name}</span>
      </p>
      <div className="flex gap-2">
        <button
          onClick={handleAccept}
          disabled={accepting}
          className="flex-1 px-3 py-1.5 text-xs font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors"
        >
          {accepting ? "Joining..." : "Accept & Join"}
        </button>
        <button
          onClick={() => removeNotification(invitation.id)}
          className="px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

export function InvitationToasts() {
  const notifications = useAppStore((s) => s.pendingNotifications);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3">
      {notifications.map((inv) => (
        <Toast key={inv.id} invitation={inv} />
      ))}
    </div>
  );
}
