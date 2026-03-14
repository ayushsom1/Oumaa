"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface Props {
  roomId: string;
  open: boolean;
  onClose: () => void;
}

export function InviteDialog({ roomId, open, onClose }: Props) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const invite = useMutation({
    mutationFn: (inviteEmail: string) =>
      api.post(`/api/v1/rooms/us/${roomId}/invite`, { email: inviteEmail }),
    onSuccess: () => {
      setSentEmail(email.trim());
      setSent(true);
      setEmail("");
      setError("");
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to send invitation");
    },
  });

  if (!open) return null;

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setError("");
    invite.mutate(email.trim());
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

        {!sent ? (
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
        ) : (
          <div className="flex items-center justify-between px-3 py-3 bg-emerald-50 border border-emerald-200 rounded-lg">
            <div>
              <span className="text-sm font-medium text-emerald-800">{sentEmail}</span>
              <p className="text-xs text-emerald-600 mt-0.5">Invitation email sent</p>
            </div>
            <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
      </div>
    </div>
  );
}
