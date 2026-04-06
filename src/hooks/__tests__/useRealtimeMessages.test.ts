/**
 * Tests for useRealtimeMessages hook — SSE retry logic when token is not ready.
 *
 * When supabase.auth.getSession() returns null, the hook should retry
 * up to 3 times before giving up and setting loading=false.
 */

import { renderHook, act, waitFor } from "@testing-library/react";
import { supabase } from "@/lib/supabase";

// Mock EventSource globally
const mockClose = jest.fn();
const mockEventSource = jest.fn().mockImplementation(() => ({
  onmessage: null,
  onerror: null,
  close: mockClose,
}));
(global as unknown as Record<string, unknown>).EventSource = mockEventSource;

import { useRealtimeMessages } from "../useRealtimeMessages";

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  mockEventSource.mockClear();
  mockClose.mockClear();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("useRealtimeMessages", () => {
  describe("initial state", () => {
    it("starts with loading=true", () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });

      const { result } = renderHook(() => useRealtimeMessages("room-1"));
      expect(result.current.loading).toBe(true);
    });

    it("starts with empty messages", () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });

      const { result } = renderHook(() => useRealtimeMessages("room-1"));
      expect(result.current.messages).toEqual([]);
    });

    it("starts with empty online users", () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });

      const { result } = renderHook(() => useRealtimeMessages("room-1"));
      expect(result.current.onlineUsers).toEqual([]);
    });
  });

  describe("successful connection", () => {
    it("creates EventSource with token when session is ready", async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: { access_token: "my-token" } },
      });

      renderHook(() => useRealtimeMessages("room-1"));

      await waitFor(() => {
        expect(mockEventSource).toHaveBeenCalledWith(
          expect.stringContaining("token=my-token")
        );
      });
    });

    it("sets loading=false after connecting", async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: { access_token: "token" } },
      });

      const { result } = renderHook(() => useRealtimeMessages("room-1"));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
    });
  });

  describe("SSE retry when token not ready", () => {
    it("retries when getSession returns null token", async () => {
      // First 2 calls return null, third returns token
      (supabase.auth.getSession as jest.Mock)
        .mockResolvedValueOnce({ data: { session: null } })
        .mockResolvedValueOnce({ data: { session: null } })
        .mockResolvedValueOnce({
          data: { session: { access_token: "delayed-token" } },
        });

      renderHook(() => useRealtimeMessages("room-1"));

      // Wait for first call
      await act(async () => {
        await Promise.resolve();
      });
      expect(mockEventSource).not.toHaveBeenCalled();

      // Advance timer for first retry (1s)
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });
      expect(mockEventSource).not.toHaveBeenCalled();

      // Advance timer for second retry (1s)
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      // Now should connect with the token
      await waitFor(() => {
        expect(mockEventSource).toHaveBeenCalledWith(
          expect.stringContaining("delayed-token")
        );
      });
    });

    it("sets loading=false after exhausting retries with no token", async () => {
      // All calls return null
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });

      const { result } = renderHook(() => useRealtimeMessages("room-1"));

      // Exhaust all 3 retries (initial + 3 retries = 4 calls)
      await act(async () => {
        await Promise.resolve();
      });

      for (let i = 0; i < 3; i++) {
        await act(async () => {
          jest.advanceTimersByTime(1000);
          await Promise.resolve();
        });
      }

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Should never have created an EventSource
      expect(mockEventSource).not.toHaveBeenCalled();
    });
  });

  describe("message handling", () => {
    it("addMessage appends without duplicates", () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });

      const { result } = renderHook(() => useRealtimeMessages("room-1"));

      const msg = {
        id: "msg-1",
        room_id: "room-1",
        user_id: "u1",
        content: "Hello",
        is_ai_response: false,
        created_at: "2025-01-01",
      };

      act(() => {
        result.current.addMessage(msg);
      });
      expect(result.current.messages).toHaveLength(1);

      // Add same message again — should not duplicate
      act(() => {
        result.current.addMessage(msg);
      });
      expect(result.current.messages).toHaveLength(1);
    });

    it("addMessage appends different messages", () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });

      const { result } = renderHook(() => useRealtimeMessages("room-1"));

      act(() => {
        result.current.addMessage({
          id: "msg-1",
          room_id: "room-1",
          user_id: "u1",
          content: "First",
          is_ai_response: false,
          created_at: "2025-01-01",
        });
        result.current.addMessage({
          id: "msg-2",
          room_id: "room-1",
          user_id: "u1",
          content: "Second",
          is_ai_response: false,
          created_at: "2025-01-01",
        });
      });

      expect(result.current.messages).toHaveLength(2);
    });
  });

  describe("cleanup", () => {
    it("closes EventSource on unmount", async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: { access_token: "token" } },
      });

      const { unmount } = renderHook(() => useRealtimeMessages("room-1"));

      await waitFor(() => {
        expect(mockEventSource).toHaveBeenCalled();
      });

      unmount();
      expect(mockClose).toHaveBeenCalled();
    });
  });
});
