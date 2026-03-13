import { useState, useCallback, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function useChat(roomId: string, roomType: "me" | "coach" = "me") {
  const [sending, setSending] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const queryClient = useQueryClient();
  const prefix = `/api/v1/rooms/${roomType}/${roomId}`;
  const abortRef = useRef<AbortController | null>(null);

  const { data, isLoading } = useQuery<{ messages: ChatMessage[] }>({
    queryKey: ["session", roomType, roomId],
    queryFn: () => api.get(`${prefix}/session`),
  });

  const messages = data?.messages ?? [];

  const sendMessage = useCallback(
    async (content: string) => {
      setSending(true);

      // Optimistic update — show user message immediately
      queryClient.setQueryData<{ messages: ChatMessage[] }>(
        ["session", roomType, roomId],
        (old) => ({
          messages: [
            ...(old?.messages ?? []),
            { role: "user", content },
          ],
        })
      );

      try {
        // Get auth token
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const token = session?.access_token;
        if (!token) throw new Error("Not authenticated");

        // Try streaming endpoint
        abortRef.current = new AbortController();
        const res = await fetch(`${API_URL}${prefix}/messages/stream`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content }),
          signal: abortRef.current.signal,
        });

        if (!res.ok || !res.body) {
          // Fallback to non-streaming endpoint
          const result = await api.post<{ response: string }>(
            `${prefix}/messages`,
            { content }
          );
          queryClient.setQueryData<{ messages: ChatMessage[] }>(
            ["session", roomType, roomId],
            (old) => ({
              messages: [
                ...(old?.messages ?? []),
                { role: "assistant", content: result.response },
              ],
            })
          );
          return;
        }

        // Add empty assistant message that we'll stream into
        queryClient.setQueryData<{ messages: ChatMessage[] }>(
          ["session", roomType, roomId],
          (old) => ({
            messages: [
              ...(old?.messages ?? []),
              { role: "assistant", content: "" },
            ],
          })
        );

        // Read SSE stream
        setStreaming(true);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          // Keep the last potentially incomplete line in the buffer
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6);
            if (payload === "[DONE]") continue;

            // Tokens are JSON-encoded strings from the backend
            try {
              accumulated += JSON.parse(payload);
            } catch {
              accumulated += payload;
            }

            const current = accumulated;
            queryClient.setQueryData<{ messages: ChatMessage[] }>(
              ["session", roomType, roomId],
              (old) => {
                if (!old) return { messages: [] };
                const msgs = [...old.messages];
                msgs[msgs.length - 1] = {
                  role: "assistant",
                  content: current,
                };
                return { messages: msgs };
              }
            );
          }
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        // On stream failure, fallback to non-streaming
        try {
          const result = await api.post<{ response: string }>(
            `${prefix}/messages`,
            { content }
          );
          queryClient.setQueryData<{ messages: ChatMessage[] }>(
            ["session", roomType, roomId],
            (old) => {
              if (!old) return { messages: [] };
              // Remove the empty assistant message if it was added
              const msgs = old.messages.filter(
                (m, i) =>
                  !(
                    i === old.messages.length - 1 &&
                    m.role === "assistant" &&
                    m.content === ""
                  )
              );
              return {
                messages: [
                  ...msgs,
                  { role: "assistant", content: result.response },
                ],
              };
            }
          );
        } catch {
          // Total failure — remove the optimistic user message too
          queryClient.setQueryData<{ messages: ChatMessage[] }>(
            ["session", roomType, roomId],
            (old) => {
              if (!old) return { messages: [] };
              // Remove both the empty assistant and the optimistic user message
              const msgs = [...old.messages];
              // Remove trailing empty assistant if present
              if (
                msgs.length > 0 &&
                msgs[msgs.length - 1].role === "assistant" &&
                msgs[msgs.length - 1].content === ""
              ) {
                msgs.pop();
              }
              // Remove trailing user message
              if (msgs.length > 0 && msgs[msgs.length - 1].role === "user") {
                msgs.pop();
              }
              return { messages: msgs };
            }
          );
        }
      } finally {
        setSending(false);
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [roomId, roomType, prefix, queryClient]
  );

  const resetChat = useCallback(async () => {
    abortRef.current?.abort();
    await api.post(`${prefix}/new-chat`);
    queryClient.setQueryData(["session", roomType, roomId], { messages: [] });
  }, [roomId, roomType, prefix, queryClient]);

  const clearLocal = useCallback(() => {
    abortRef.current?.abort();
    queryClient.removeQueries({ queryKey: ["session", roomType, roomId] });
  }, [roomId, roomType, queryClient]);

  return {
    messages,
    sending,
    streaming,
    isLoading,
    sendMessage,
    resetChat,
    clearLocal,
    prefix,
  };
}
