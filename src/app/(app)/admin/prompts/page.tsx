"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface SystemPrompt {
  id: string;
  name: string;
  prompt_text: string;
  room_type: "me" | "us" | "coach" | null;
  is_active: boolean;
  version: number;
  created_at: string;
}

const typeConfig: Record<
  string,
  { label: string; description: string; bg: string; icon: React.ReactNode }
> = {
  me: {
    label: "Me Rooms",
    description:
      "This prompt applies to all Me Room conversations (1:1 user with AI).",
    bg: "bg-blue-50 text-blue-700 border-blue-100",
    icon: (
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
          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
        />
      </svg>
    ),
  },
  us: {
    label: "Us Rooms",
    description:
      "This prompt applies to all Us Room conversations (group chat + AI on @ai mention).",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-100",
    icon: (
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
          d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
        />
      </svg>
    ),
  },
  coach: {
    label: "Coach Rooms",
    description:
      "This prompt applies to all Coach Room conversations (1:1 AI coaching).",
    bg: "bg-violet-50 text-violet-700 border-violet-100",
    icon: (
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
          d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"
        />
      </svg>
    ),
  },
};

function RoomTypePromptCard({
  roomType,
  prompt,
}: {
  roomType: "me" | "us" | "coach";
  prompt: SystemPrompt | undefined;
}) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(prompt?.prompt_text || "");
  const [saved, setSaved] = useState(false);
  const config = typeConfig[roomType];

  const mutation = useMutation({
    mutationFn: (promptText: string) =>
      api.put(`/api/v1/rooms/admin/system-prompts/${roomType}`, {
        prompt_text: promptText,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-system-prompts"] });
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-1 gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${config.bg}`}
          >
            {config.icon}
            {config.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.5 12.75l6 6 9-13.5"
                />
              </svg>
              Saved
            </span>
          )}
          {!editing ? (
            <button
              onClick={() => {
                setText(prompt?.prompt_text || "");
                setEditing(true);
              }}
              className="text-xs font-medium text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {prompt?.prompt_text ? "Edit" : "Add Prompt"}
            </button>
          ) : (
            <div className="flex gap-1.5">
              <button
                onClick={() => {
                  setEditing(false);
                  setText(prompt?.prompt_text || "");
                }}
                className="text-xs font-medium text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => mutation.mutate(text)}
                disabled={mutation.isPending}
                className="text-xs font-semibold text-white bg-[#111827] px-3 py-1.5 rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors"
              >
                {mutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-gray-400 mb-4">{config.description}</p>

      {editing ? (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          className="w-full px-4 py-3 bg-[#f5f4f0] border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#111827]/10 focus:border-gray-300 resize-y transition-all"
          placeholder="Enter the system prompt for this room type. This tells the AI how to behave in all rooms of this type..."
        />
      ) : prompt?.prompt_text ? (
        <div className="bg-[#f5f4f0] rounded-xl p-4">
          <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
            {prompt.prompt_text}
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 bg-gray-50 border border-dashed border-gray-200 rounded-xl p-4">
          <svg
            className="w-4 h-4 text-gray-300 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
            />
          </svg>
          <p className="text-sm text-gray-400 italic">
            No prompt set — using the global default.
          </p>
        </div>
      )}
    </div>
  );
}

export default function SystemPromptsPage() {
  const { data: prompts, isLoading } = useQuery<SystemPrompt[]>({
    queryKey: ["admin-system-prompts"],
    queryFn: () => api.get("/api/v1/rooms/admin/system-prompts"),
  });

  const mePrompt = prompts?.find((p) => p.room_type === "me");
  const usPrompt = prompts?.find((p) => p.room_type === "us");
  const coachPrompt = prompts?.find((p) => p.room_type === "coach");

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#d4a843] uppercase tracking-widest mb-1.5">
          Admin
        </p>
        <h1 className="text-2xl font-serif text-gray-900">System Prompts</h1>
        <p className="text-sm text-gray-500 mt-1.5">
          Configure the AI system prompt for each room type. The prompt applies
          to all rooms of that type.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-gray-400 py-4">
          <svg
            className="w-4 h-4 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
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
          Loading prompts...
        </div>
      ) : (
        <div className="space-y-4">
          <RoomTypePromptCard roomType="me" prompt={mePrompt} />
          <RoomTypePromptCard roomType="us" prompt={usPrompt} />
          <RoomTypePromptCard roomType="coach" prompt={coachPrompt} />
        </div>
      )}
    </div>
  );
}
