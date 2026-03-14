"use client";

import { use, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useChat } from "@/hooks/useChat";
import { useRealtimeMessages, type RealtimeMessage } from "@/hooks/useRealtimeMessages";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { InviteDialog } from "@/components/rooms/InviteDialog";
import { useAppStore } from "@/lib/store";
import type { Room } from "@/hooks/useRooms";

const roomMeta: Record<string, { label: string; badge: string; badgeBg: string }> = {
  me: {
    label: "Me Room",
    badge: "Personal AI",
    badgeBg: "bg-blue-50 text-blue-600 border-blue-100",
  },
  us: {
    label: "Us Room",
    badge: "Group Chat",
    badgeBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  coach: {
    label: "Coach Room",
    badge: "AI Coach",
    badgeBg: "bg-violet-50 text-violet-600 border-violet-100",
  },
};

function BackIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
      />
    </svg>
  );
}

function RoomHeader({
  room,
  actions,
}: {
  room: Room;
  actions?: React.ReactNode;
}) {
  const meta = roomMeta[room.type] ?? { label: room.type, badge: room.type, badgeBg: "bg-gray-50 text-gray-600 border-gray-100" };

  return (
    <div className="flex items-center justify-between mb-3 sm:mb-4 gap-2">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Link
          href="/dashboard"
          className="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors flex-shrink-0"
        >
          <BackIcon />
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-semibold text-gray-900 truncate">{room.name}</h1>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${meta.badgeBg}`}
            >
              {meta.badge}
            </span>
          </div>
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
}

function MeRoomChat({ roomId }: { roomId: string }) {
  const { messages, sending, streaming, isLoading, sendMessage, resetChat, clearLocal } =
    useChat(roomId);

  useEffect(() => {
    return () => {
      api.post(`/api/v1/rooms/me/${roomId}/end-session`).catch(() => {});
      clearLocal();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  return (
    <ChatContainer
      messages={messages}
      onSend={sendMessage}
      sending={sending && !streaming}
      inputDisabled={sending}
      loading={isLoading}
      headerActions={
        <button
          onClick={resetChat}
          className="text-xs font-medium text-gray-400 hover:text-gray-600 px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5"
        >
          <svg
            className="w-3 h-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
            />
          </svg>
          New Chat
        </button>
      }
    />
  );
}

function UsRoomChat({ roomId }: { roomId: string }) {
  const { messages, onlineUsers, loading: messagesLoading, aiThinking, addMessage } =
    useRealtimeMessages(roomId);
  const user = useAppStore((s) => s.user);
  const [inviteOpen, setInviteOpen] = useState(false);
  const prevOnlineCount = useRef(onlineUsers.length);
  const connectedRef = useRef(false);

  // Track when SSE stream is actually connected (not loading anymore)
  useEffect(() => {
    if (!messagesLoading) {
      connectedRef.current = true;
    }
  }, [messagesLoading]);

  // Leave room on unmount (non-owner members get removed)
  useEffect(() => {
    const leaveRoom = () => {
      if (!connectedRef.current) return;
      api.post(`/api/v1/rooms/us/${roomId}/leave`).catch(() => {});
    };
    window.addEventListener("beforeunload", leaveRoom);
    return () => {
      window.removeEventListener("beforeunload", leaveRoom);
      leaveRoom();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  useEffect(() => {
    if (onlineUsers.length > prevOnlineCount.current && inviteOpen) {
      setInviteOpen(false);
    }
    prevOnlineCount.current = onlineUsers.length;
  }, [onlineUsers.length, inviteOpen]);

  const nameMap: Record<string, string> = {};
  onlineUsers.forEach((u) => {
    nameMap[u.id] = u.name || u.email || "User";
  });

  const chatMessages = messages.map((m) => {
    const isMe = m.user_id === user?.id;
    const senderName = m.is_ai_response
      ? "AI"
      : isMe
        ? "You"
        : nameMap[m.user_id || ""] || "User";

    return {
      role: (isMe && !m.is_ai_response ? "user" : "assistant") as
        | "user"
        | "assistant",
      content: m.is_ai_response ? m.content : `${senderName}: ${m.content}`,
    };
  });

  async function handleSend(content: string) {
    const res = await api.post<{
      message: RealtimeMessage;
      ai_response: unknown;
    }>(`/api/v1/rooms/us/${roomId}/message`, { content });
    if (res.message) {
      addMessage(res.message);
    }
  }

  return (
    <>
      <ChatContainer
        messages={chatMessages}
        onSend={handleSend}
        sending={aiThinking}
        loading={messagesLoading}
        placeholder="Type a message... (use @ai to ask AI)"
        headerActions={
          <div className="flex items-center gap-2 sm:gap-3">
            {onlineUsers.length > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="flex -space-x-1">
                  {onlineUsers.slice(0, 3).map((u) => (
                    <span
                      key={u.id}
                      title={u.name || u.email || "User"}
                      className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 border-2 border-white text-[10px] font-semibold text-gray-600"
                    >
                      {(u.name || u.email || "?")[0].toUpperCase()}
                    </span>
                  ))}
                </div>
                <span className="hidden sm:inline text-[10px] text-gray-400">
                  {onlineUsers.length} online
                </span>
              </div>
            )}
            <button
              onClick={() => setInviteOpen(true)}
              className="text-xs font-medium text-gray-400 hover:text-gray-600 px-2 sm:px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5"
            >
              <svg
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"
                />
              </svg>
              <span className="hidden sm:inline">Invite</span>
            </button>
          </div>
        }
      />
      <InviteDialog
        roomId={roomId}
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />
    </>
  );
}

function CoachRoomChat({ roomId }: { roomId: string }) {
  const { messages, sending, streaming, isLoading, sendMessage, resetChat, clearLocal, prefix } =
    useChat(roomId, "coach");

  useEffect(() => {
    return () => {
      api.post(`/api/v1/rooms/coach/${roomId}/end-session`).catch(() => {});
      clearLocal();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  return (
    <ChatContainer
      messages={messages}
      onSend={sendMessage}
      sending={sending && !streaming}
      inputDisabled={sending}
      loading={isLoading}
      headerActions={
        <button
          onClick={resetChat}
          className="text-xs font-medium text-gray-400 hover:text-gray-600 px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5"
        >
          <svg
            className="w-3 h-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
            />
          </svg>
          New Chat
        </button>
      }
    />
  );
}

export default function RoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { appRole, subscribedRoomTypes } = useAppStore();
  const isAdmin = appRole === "admin";
  const inviteHandled = useRef(false);
  const inviteToken = searchParams.get("invite");
  const [inviteProcessing, setInviteProcessing] = useState(!!inviteToken);

  // Auto-accept invitation from email link (?invite=TOKEN)
  // Must complete BEFORE room query fires so user is a member
  useEffect(() => {
    if (!inviteToken || inviteHandled.current) return;
    inviteHandled.current = true;

    api
      .post("/api/v1/rooms/invitations/accept", { token: inviteToken })
      .catch(() => {})
      .finally(() => {
        setInviteProcessing(false);
        // Remove ?invite from URL without reload
        const url = new URL(window.location.href);
        url.searchParams.delete("invite");
        window.history.replaceState({}, "", url.pathname);
      });
  }, [inviteToken]);

  const {
    data: room,
    isLoading,
    error,
  } = useQuery<Room>({
    queryKey: ["room", id],
    queryFn: () => api.get(`/api/v1/rooms/${id}`),
    enabled: !inviteProcessing, // Wait for invite acceptance before fetching room
  });

  if (inviteProcessing || isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-400 py-8">
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        Loading room...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-6 h-6 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
            />
          </svg>
        </div>
        <p className="text-base font-semibold text-gray-900 mb-1">
          Unable to access room
        </p>
        <p className="text-sm text-gray-500 mb-5">
          You may not have access to this room, or an active subscription may be required.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="px-5 py-2.5 text-sm font-semibold bg-[#111827] text-white rounded-xl hover:bg-gray-800 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 text-sm">Room not found.</p>
      </div>
    );
  }

  if (
    !isAdmin &&
    room.my_role === "owner" &&
    !subscribedRoomTypes.includes(room.type)
  ) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-6 h-6 text-amber-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
            />
          </svg>
        </div>
        <p className="text-base font-semibold text-gray-900 mb-1">
          Subscription Required
        </p>
        <p className="text-sm text-gray-500 mb-5">
          You need an active subscription to access {room.type} rooms.
        </p>
        <button
          onClick={() => router.push("/subscriptions")}
          className="px-5 py-2.5 text-sm font-semibold bg-[#111827] text-white rounded-xl hover:bg-gray-800 transition-colors"
        >
          View Plans
        </button>
      </div>
    );
  }

  return (
    <div>
      <RoomHeader room={room} />
      {room.type === "me" && <MeRoomChat roomId={id} />}
      {room.type === "us" && <UsRoomChat roomId={id} />}
      {room.type === "coach" && <CoachRoomChat roomId={id} />}
    </div>
  );
}
