import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function useChat(roomId: string, roomType: "me" | "coach" = "me") {
  const [sending, setSending] = useState(false);
  const queryClient = useQueryClient();
  const prefix = `/api/v1/rooms/${roomType}/${roomId}`;

  const { data, isLoading } = useQuery<{ messages: ChatMessage[] }>({
    queryKey: ["session", roomType, roomId],
    queryFn: () => api.get(`${prefix}/session`),
  });

  const messages = data?.messages ?? [];

  const sendMessage = useCallback(
    async (content: string) => {
      setSending(true);

      // Optimistic update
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
      } finally {
        setSending(false);
      }
    },
    [roomId, roomType, prefix, queryClient]
  );

  const resetChat = useCallback(async () => {
    await api.post(`${prefix}/new-chat`);
    queryClient.setQueryData(["session", roomType, roomId], { messages: [] });
  }, [roomId, roomType, prefix, queryClient]);

  const clearLocal = useCallback(() => {
    queryClient.removeQueries({ queryKey: ["session", roomType, roomId] });
  }, [roomId, roomType, queryClient]);

  return { messages, sending, isLoading, sendMessage, resetChat, clearLocal, prefix };
}
