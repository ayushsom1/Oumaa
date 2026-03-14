"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface Invitation {
  id: string;
  invited_email: string;
  status: string;
  created_at: string;
  expires_at: string;
}

interface Props {
  roomId: string;
  open: boolean;
  onClose: () => void;
}

export function InviteDialog({ roomId, open, onClose }: Props) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeInvite, setActiveInvite] = useState<Invitation | null>(null);
  const [fetched, setFetched] = useState(false);
  const queryClient = useQueryClient();

  // Fetch invitations every time dialog opens
  useEffect(() => {
    if (!open) {
      setFetched(false);
      setActiveInvite(null);
      setError("");
      return;
    }

    setLoading(true);
    api
      .get<Invitation[]>(`/api/v1/rooms/us/${roomId}/invitations`)
      .then((invitations) => {
        const active = invitations.find(
          (inv) =>
            (inv.status === "pending" || inv.status === "accepted") &&
            new Date(inv.expires_at) > new Date()
        );
        setActiveInvite(active ?? null);
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
        setFetched(true);
      });
  }, [open, roomId]);

  const invite = useMutation({
    mutationFn: (inviteEmail: string) =>
      api.post(`/api/v1/rooms/us/${roomId}/invite`, { email: inviteEmail }),
    onSuccess: () => {
      setEmail("");
      setError("");
      // Refetch to show the new active invite
      api
        .get<Invitation[]>(`/api/v1/rooms/us/${roomId}/invitations`)
        .then((invitations) => {
          const active = invitations.find(
            (inv) =>
              (inv.status === "pending" || inv.status === "accepted") &&
              new Date(inv.expires_at) > new Date()
          );
          setActiveInvite(active ?? null);
        })
        .catch(() => {});
      queryClient.invalidateQueries({ queryKey: ["room-invitations", roomId] });
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to send invitation");
    },
  });

  const cancelInvite = useMutation({
    mutationFn: (invitationId: string) =>
      api.delete(`/api/v1/rooms/us/${roomId}/invitations/${invitationId}`),
    onSuccess: () => {
      setError("");
      setActiveInvite(null);
      queryClient.invalidateQueries({ queryKey: ["room-invitations", roomId] });
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to cancel invitation");
    },
  });

  if (!open) return null;

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setError("");
    invite.mutate(email.trim());
  }

  function timeLeft(expiresAt: string) {
    const diff = new Date(expiresAt).getTime() - Date.now();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h left`;
    return "Expiring soon";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-t-xl sm:rounded-xl shadow-lg w-full sm:max-w-md p-5 sm:p-6 space-y-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Invite to Chat</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-lg"
          >
            &times;
          </button>
        </div>

        <p className="text-sm text-gray-500">
          Invite one person to join this room. They&apos;ll receive an email with a link to enter.
        </p>

        {loading || !fetched ? (
          <div className="flex items-center gap-2 text-sm text-gray-400 py-2">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Loading...
          </div>
        ) : activeInvite ? (
          <div className="px-3 py-3 bg-amber-50 border border-amber-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-amber-800">
                  {activeInvite.invited_email}
                </span>
                <p className="text-xs text-amber-600 mt-0.5">
                  {activeInvite.status === "accepted" ? "Accepted" : "Pending"} &middot; {timeLeft(activeInvite.expires_at)}
                </p>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                activeInvite.status === "accepted"
                  ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                  : "bg-amber-50 text-amber-600 border-amber-200"
              }`}>
                {activeInvite.status === "accepted" ? "Accepted" : "Pending"}
              </span>
            </div>
            <button
              onClick={() => cancelInvite.mutate(activeInvite.id)}
              disabled={cancelInvite.isPending}
              className="w-full text-xs font-medium text-red-600 hover:text-red-700 px-3 py-1.5 border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              {cancelInvite.isPending ? "Cancelling..." : "Cancel Invitation"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleInvite} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={invite.isPending || !email.trim()}
              className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              {invite.isPending ? "Sending..." : "Invite"}
            </button>
          </form>
        )}

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
      </div>
    </div>
  );
}
