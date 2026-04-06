/**
 * Tests for useChat hook — specifically the token fallback behavior.
 *
 * When supabase.auth.getSession() returns no token (session not ready),
 * sendMessage should fall back to api.post instead of throwing.
 */

import { renderHook, act, waitFor } from "@testing-library/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

// Mock api module
const mockGet = jest.fn();
const mockPost = jest.fn();
jest.mock("@/lib/api", () => ({
  api: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
  },
}));

import { useChat } from "../useChat";

function createWrapper() {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return React.createElement(QueryClientProvider, { client: qc }, children);
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  (global.fetch as jest.Mock).mockReset();
  // Default: session query returns empty messages
  mockGet.mockResolvedValue({ messages: [] });
});

describe("useChat", () => {
  it("returns empty messages initially", async () => {
    const { result } = renderHook(() => useChat("room-1", "me"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.messages).toEqual([]);
  });

  it("fetches session on mount", async () => {
    renderHook(() => useChat("room-1", "me"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith("/api/v1/rooms/me/room-1/session");
    });
  });

  describe("sendMessage — token fallback", () => {
    it("falls back to api.post when session token is null", async () => {
      // getSession returns null (no token)
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });
      mockPost.mockResolvedValue({ response: "AI response via fallback" });

      const { result } = renderHook(() => useChat("room-1", "me"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.sendMessage("Hello");
      });

      // Should have used api.post (which awaits token internally) NOT fetch
      expect(mockPost).toHaveBeenCalledWith(
        "/api/v1/rooms/me/room-1/messages",
        { content: "Hello" }
      );
      // fetch (streaming) should NOT have been called
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it("attempts streaming when session token is available", async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: { access_token: "valid-token" } },
      });

      // Mock streaming fetch — return non-ok to trigger fallback
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        body: null,
      });
      mockPost.mockResolvedValue({ response: "AI via non-stream" });

      const { result } = renderHook(() => useChat("room-1", "me"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.sendMessage("Hi");
      });

      // Should have attempted streaming fetch first
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/messages/stream"),
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            Authorization: "Bearer valid-token",
          }),
        })
      );

      // Then fell back to api.post
      expect(mockPost).toHaveBeenCalledWith(
        "/api/v1/rooms/me/room-1/messages",
        { content: "Hi" }
      );
    });

    it("shows optimistic user message immediately", async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
      });
      mockPost.mockResolvedValue({ response: "Reply" });

      const { result } = renderHook(() => useChat("room-1", "me"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      // Don't await — check intermediate state
      let sendPromise: Promise<void>;
      act(() => {
        sendPromise = result.current.sendMessage("My message");
      });

      // User message should appear optimistically
      expect(result.current.messages).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ role: "user", content: "My message" }),
        ])
      );

      await act(async () => {
        await sendPromise!;
      });
    });
  });

  describe("resetChat", () => {
    it("clears messages via api.post and query cache", async () => {
      mockPost.mockResolvedValue({});

      const { result } = renderHook(() => useChat("room-1", "me"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.resetChat();
      });

      expect(mockPost).toHaveBeenCalledWith("/api/v1/rooms/me/room-1/new-chat");
      expect(result.current.messages).toEqual([]);
    });
  });
});
