"use client";

interface Props {
  role: "user" | "assistant";
  content: string;
}

function AIAvatar() {
  return (
    <div className="w-7 h-7 rounded-full bg-[#111827] flex items-center justify-center flex-shrink-0 mb-0.5">
      <svg
        className="w-3.5 h-3.5 text-[#d4a843]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
        />
      </svg>
    </div>
  );
}

export function MessageBubble({ role, content }: Props) {
  const isUser = role === "user";

  return (
    <div className={`flex items-end gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {!isUser && <AIAvatar />}

      <div
        className={`max-w-[85%] sm:max-w-[72%] px-3 sm:px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-[#111827] text-white rounded-br-sm"
            : "bg-white text-gray-800 border border-gray-200 rounded-bl-sm shadow-sm"
        }`}
      >
        {content}
      </div>
    </div>
  );
}
