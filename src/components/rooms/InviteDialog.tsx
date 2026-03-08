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
  const [sentEmails, setSentEmails] = useState<string[]>([]);

  const invite = useMutation({
    mutationFn: (inviteEmail: string) =>
      api.post(`/api/v1/rooms/us/${roomId}/invite`, { email: inviteEmail }),
    onSuccess: () => {
      setSentEmails((prev) => [...prev, email.trim()]);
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

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        {sentEmails.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Invited
            </p>
            <div className="space-y-1">
              {sentEmails.map((e) => (
                <div
                  key={e}
                  className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg"
                >
                  <span className="text-sm text-gray-700">{e}</span>
                  <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                    Sent
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
