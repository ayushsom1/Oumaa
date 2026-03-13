"use client";

import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  messages: Message[];
  onSend: (content: string) => void;
  sending?: boolean;
  inputDisabled?: boolean;
  loading?: boolean;
  placeholder?: string;
  headerActions?: React.ReactNode;
}

export function ChatContainer({
  messages,
  onSend,
  sending,
  inputDisabled,
  loading,
  placeholder,
  headerActions,
}: Props) {
  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] md:h-[calc(100vh-8rem)] bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      {headerActions && (
        <div className="flex items-center justify-end px-5 py-3 border-b border-gray-100 bg-white">
          {headerActions}
        </div>
      )}
      <MessageList messages={messages} loading={sending} />
      {!loading && (
        <ChatInput onSend={onSend} disabled={inputDisabled ?? sending} placeholder={placeholder} />
      )}
    </div>
  );
}
