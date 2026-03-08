"use client";

import { useState, useRef, useEffect } from "react";

const MAX_MESSAGE_LENGTH = 4000;

interface Props {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSend,
  disabled,
  placeholder = "Type a message...",
}: Props) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 140)}px`;
  }, [value]);

  function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    if (trimmed.length > MAX_MESSAGE_LENGTH) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    textareaRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const trimmedLength = value.trim().length;
  const overLimit = trimmedLength > MAX_MESSAGE_LENGTH;
  const canSend = trimmedLength > 0 && !overLimit && !disabled;

  return (
    <div className="border-t border-gray-100 px-2.5 sm:px-4 py-2.5 sm:py-3 bg-white">
      <div className="flex items-end gap-2 sm:gap-3 bg-[#f5f4f0] border border-gray-200 rounded-2xl px-3 sm:px-4 py-2.5 focus-within:border-gray-300 focus-within:ring-2 focus-within:ring-gray-900/5 transition-all">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none disabled:opacity-50 min-h-[22px] max-h-[140px] leading-relaxed py-0.5"
        />
        <button
          onClick={handleSubmit}
          disabled={!canSend}
          className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-150 ${
            canSend
              ? "bg-[#111827] hover:bg-gray-800 text-white shadow-sm"
              : "bg-gray-200 text-gray-400 cursor-default"
          }`}
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
            />
          </svg>
        </button>
      </div>
      <div className="flex items-center justify-between mt-2 px-1">
        <p className="text-[10px] text-gray-300 hidden sm:block">
          Enter to send &middot; Shift+Enter for new line
        </p>
        {trimmedLength > MAX_MESSAGE_LENGTH * 0.8 && (
          <p className={`text-[10px] ${overLimit ? "text-red-400" : "text-gray-300"}`}>
            {trimmedLength}/{MAX_MESSAGE_LENGTH}
          </p>
        )}
      </div>
    </div>
  );
}
