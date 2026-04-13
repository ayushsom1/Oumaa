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
        // Get auth token — getSession() is async and always returns fresh state
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const token = session?.access_token;

        if (!token) {
          // Session not ready yet — fall back to non-streaming (api.post awaits token)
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

        // Read SSE stream
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";
        let buffer = "";
        let firstToken = true;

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
              const parsed = JSON.parse(payload);
              // Check if backend sent an error event
              if (parsed && typeof parsed === "object" && parsed.error) {
                throw new Error(parsed.error);
              }
              accumulated += parsed;
            } catch (parseErr) {
              // If it's a stream error from backend, re-throw to trigger fallback
              if (parseErr instanceof Error && parseErr.message && !parseErr.message.includes("JSON")) {
                throw parseErr;
              }
              accumulated += payload;
            }

            if (firstToken) {
              // Add assistant message on first token — until now, bouncing dots were visible
              firstToken = false;
              setStreaming(true);
              queryClient.setQueryData<{ messages: ChatMessage[] }>(
                ["session", roomType, roomId],
                (old) => ({
                  messages: [
                    ...(old?.messages ?? []),
                    { role: "assistant", content: accumulated },
                  ],
                })
              );
              continue;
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
        // If stream ended without yielding any tokens, fall back to non-streaming
        if (firstToken && accumulated === "") {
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
            (old) => ({
              messages: [
                ...(old?.messages ?? []),
                { role: "assistant", content: result.response },
              ],
            })
          );
        } catch {
          // Total failure — remove the optimistic user message
          queryClient.setQueryData<{ messages: ChatMessage[] }>(
            ["session", roomType, roomId],
            (old) => {
              if (!old) return { messages: [] };
              const msgs = [...old.messages];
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
