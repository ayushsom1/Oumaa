import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";

export interface RealtimeMessage {
  id: string;
  room_id: string;
  user_id: string | null;
  content: string;
  is_ai_response: boolean;
  created_at: string;
}

export interface OnlineUser {
  id: string;
  email: string | null;
  name: string | null;
}

export function useRealtimeMessages(roomId: string) {
  const [messages, setMessages] = useState<RealtimeMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiThinking, setAiThinking] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Connect to SSE stream — no history loaded (messages are analytics-only)
  useEffect(() => {
    let alive = true;
    setMessages([]);
    setOnlineUsers([]);
    setLoading(true);

    async function connectSSE(retries = 3) {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!alive) return;

      if (!token) {
        // Session not ready yet — retry after a short delay
        if (retries > 0) {
          setTimeout(() => alive && connectSSE(retries - 1), 1000);
        } else {
          setLoading(false); // Give up — show empty state instead of infinite spinner
        }
        return;
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const url = `${apiUrl}/api/v1/rooms/us/${roomId}/stream?token=${encodeURIComponent(token)}`;

      const es = new EventSource(url);
      eventSourceRef.current = es;
      setLoading(false);

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === "new_message" && data.message) {
            const msg = data.message as RealtimeMessage;
            // Clear thinking indicator when AI response arrives
            if (msg.is_ai_response) {
              setAiThinking(false);
            }
            setMessages((prev) => {
              if (prev.some((m) => m.id === msg.id)) return prev;
              return [...prev, msg];
            });
          }

          if (data.type === "ai_thinking") {
            setAiThinking(true);
          }

          if (data.type === "user_joined" || data.type === "user_left") {
            setOnlineUsers(data.connected_users || []);
          }
        } catch {
          // ignore parse errors
        }
      };

      es.onerror = () => {
        if (!alive) {
          es.close();
        }
      };
    }

    connectSSE();

    return () => {
      alive = false;
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [roomId]);

  const addMessage = useCallback((msg: RealtimeMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  return { messages, onlineUsers, loading, aiThinking, addMessage };
}
