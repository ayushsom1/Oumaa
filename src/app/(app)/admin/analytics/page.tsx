"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface AnalyticsMessage {
  id: string;
  room_id: string;
  user_id: string | null;
  content: string;
  is_ai_response: boolean;
  ai_model_used: string | null;
  ai_tokens_used: number | null;
  response_time_ms: number | null;
  created_at: string;
  room_type: string;
  room_name: string;
  user_name: string;
}

interface MessagesResponse {
  messages: AnalyticsMessage[];
  total: number;
  page: number;
  per_page: number;
}

const roomTypeFilter = [
  { value: "", label: "All Rooms" },
  { value: "me", label: "Me Room" },
  { value: "us", label: "Us Room" },
  { value: "coach", label: "Coach Room" },
];

const roomTypeBadge: Record<string, { label: string; bg: string }> = {
  me: { label: "Me", bg: "bg-blue-50 text-blue-700 border-blue-100" },
  us: { label: "Us", bg: "bg-emerald-50 text-emerald-700 border-emerald-100" },
  coach: { label: "Coach", bg: "bg-violet-50 text-violet-700 border-violet-100" },
};

export default function AdminAnalyticsPage() {
  const [page, setPage] = useState(1);
  const [roomType, setRoomType] = useState("");
  const perPage = 30;

  const { data, isLoading } = useQuery<MessagesResponse>({
    queryKey: ["admin-analytics", page, roomType],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
      });
      if (roomType) params.set("room_type", roomType);
      return api.get(`/api/v1/rooms/admin/analytics/messages?${params}`);
    },
  });

  const totalPages = data ? Math.ceil(data.total / perPage) : 0;

  // Pair Q&A: group user message followed by AI response
  const conversationPairs: { question: AnalyticsMessage; answer: AnalyticsMessage | null }[] = [];
  if (data?.messages) {
    const msgs = [...data.messages].reverse(); // chronological order
    for (let i = 0; i < msgs.length; i++) {
      const msg = msgs[i];
      if (!msg.is_ai_response) {
        // Find next AI response in same room
        const nextAi =
          i + 1 < msgs.length &&
          msgs[i + 1].is_ai_response &&
          msgs[i + 1].room_id === msg.room_id
            ? msgs[i + 1]
            : null;
        conversationPairs.push({ question: msg, answer: nextAi });
        if (nextAi) i++; // skip the paired AI message
      } else {
        // Standalone AI response (e.g. from @ai in Us Room with no clear pair)
        conversationPairs.push({ question: msg, answer: null });
      }
    }
    conversationPairs.reverse(); // back to newest-first
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#d4a843] uppercase tracking-widest mb-1.5">
          Admin
        </p>
        <h1 className="text-2xl font-serif text-gray-900">Room Analytics</h1>
        <p className="text-sm text-gray-500 mt-1.5">
          View all questions and AI responses across rooms for analytics.
        </p>
      </div>

      {/* Stats */}
      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">
              Total Messages
            </p>
            <p className="text-2xl font-bold text-gray-900">{data.total}</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">
              Page
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {page} / {totalPages || 1}
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {roomTypeFilter.map((f) => (
          <button
            key={f.value}
            onClick={() => {
              setRoomType(f.value);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              roomType === f.value
                ? "bg-[#111827] text-white border-[#111827]"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-gray-400 py-8">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading messages...
        </div>
      ) : conversationPairs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
            <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-400">No messages found</p>
          <p className="text-xs text-gray-300 mt-1">Messages will appear here once users start chatting.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {conversationPairs.map((pair, i) => {
            const msg = pair.question;
            const rtBadge = roomTypeBadge[msg.room_type];
            return (
              <div key={`${msg.id}-${i}`} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 px-3 sm:px-5 py-2.5 sm:py-3 border-b border-gray-50">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {rtBadge && (
                      <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${rtBadge.bg}`}>
                        {rtBadge.label}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-gray-700 truncate">
                      {msg.room_name}
                    </span>
                    <span className="text-xs text-gray-300">|</span>
                    <span className="text-xs text-gray-400 truncate">
                      {msg.user_name}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-400 sm:flex-shrink-0">
                    {new Date(msg.created_at).toLocaleString()}
                  </span>
                </div>

                {/* Question */}
                <div className="px-3 sm:px-5 py-3">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">
                    {msg.is_ai_response ? "AI Response" : "Question"}
                  </p>
                  <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap break-words">
                    {msg.content.length > 500 ? msg.content.slice(0, 500) + "..." : msg.content}
                  </p>
                </div>

                {/* Answer */}
                {pair.answer && (
                  <div className="px-3 sm:px-5 py-3 bg-gray-50/50 border-t border-gray-50">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="text-[10px] font-semibold text-[#d4a843] uppercase tracking-widest">
                        AI Response
                      </p>
                      {pair.answer.ai_model_used && (
                        <span className="text-[10px] text-gray-300">
                          {pair.answer.ai_model_used}
                        </span>
                      )}
                      {pair.answer.response_time_ms && (
                        <span className="text-[10px] text-gray-300">
                          {pair.answer.response_time_ms}ms
                        </span>
                      )}
                      {pair.answer.ai_tokens_used && (
                        <span className="text-[10px] text-gray-300">
                          {pair.answer.ai_tokens_used} tokens
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                      {pair.answer.content.length > 500
                        ? pair.answer.content.slice(0, 500) + "..."
                        : pair.answer.content}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-6 gap-2">
          <p className="text-xs text-gray-400">
            Page {page} of {totalPages} ({data?.total} total)
          </p>
          <div className="flex gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-30 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-30 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
