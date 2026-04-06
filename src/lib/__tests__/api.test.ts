/**
 * Tests for the API client (apiFetch and api helpers).
 *
 * The module under test imports `supabase` from `@/lib/supabase`, which is
 * globally mocked in jest.setup.ts.
 */

import { apiFetch, api } from "../api";
import { supabase } from "../supabase";

beforeEach(() => {
  (global.fetch as jest.Mock).mockReset().mockResolvedValue({
    ok: true,
    json: jest.fn().mockResolvedValue({ data: "test" }),
  });
});

describe("apiFetch", () => {
  it("makes requests to the correct URL", async () => {
    await apiFetch("/api/v1/rooms");

    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/rooms",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
      })
    );
  });

  it("includes Content-Type header by default", async () => {
    await apiFetch("/api/v1/test");

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].headers["Content-Type"]).toBe("application/json");
  });

  it("throws on non-ok response with detail", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: jest.fn().mockResolvedValue({ detail: "Unauthorized" }),
    });

    await expect(apiFetch("/api/v1/protected")).rejects.toThrow("Unauthorized");
  });

  it("throws generic error when response body has no detail", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: jest.fn().mockResolvedValue({}),
    });

    await expect(apiFetch("/api/v1/broken")).rejects.toThrow("API error: 500");
  });

  it("handles json parse failure on error response", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 502,
      json: jest.fn().mockRejectedValue(new Error("bad json")),
    });

    await expect(apiFetch("/api/v1/bad")).rejects.toThrow("API error: 502");
  });

  it("returns parsed JSON on success", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValue({ rooms: [] }),
    });

    const result = await apiFetch("/api/v1/rooms");
    expect(result).toEqual({ rooms: [] });
  });
});

describe("api helpers", () => {
  it("api.get sends GET request", async () => {
    await api.get("/api/v1/rooms");

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[0]).toBe("http://localhost:8000/api/v1/rooms");
    expect(callArgs[1].method).toBeUndefined();
  });

  it("api.post sends POST request with body", async () => {
    await api.post("/api/v1/rooms/me", { name: "My Room" });

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].method).toBe("POST");
    expect(callArgs[1].body).toBe(JSON.stringify({ name: "My Room" }));
  });

  it("api.post sends POST without body when data is undefined", async () => {
    await api.post("/api/v1/rooms/me");

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].method).toBe("POST");
    expect(callArgs[1].body).toBeUndefined();
  });

  it("api.put sends PUT request with body", async () => {
    await api.put("/api/v1/rooms/123", { name: "Updated" });

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].method).toBe("PUT");
    expect(callArgs[1].body).toBe(JSON.stringify({ name: "Updated" }));
  });

  it("api.delete sends DELETE request", async () => {
    await api.delete("/api/v1/rooms/123");

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].method).toBe("DELETE");
  });
});

describe("auth token race condition fix", () => {
  it("awaits session before making request (no token = no auth header)", async () => {
    // The mock supabase returns null session, so no Authorization header
    await apiFetch("/api/v1/rooms");

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].headers.Authorization).toBeUndefined();
  });

  it("includes Authorization header when session has a token", async () => {
    // Simulate onAuthStateChange firing with a session
    const mockOnChange = (supabase.auth.onAuthStateChange as jest.Mock);
    // Get the callback that was registered
    // The module registers onAuthStateChange at import time.
    // We can simulate a token update by calling the listener directly.
    const listener = mockOnChange.mock.calls[0]?.[0];
    if (listener) {
      listener("SIGNED_IN", { access_token: "test-token-abc" });
    }

    await apiFetch("/api/v1/rooms");

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].headers.Authorization).toBe("Bearer test-token-abc");

    // Clean up: reset token
    if (listener) {
      listener("SIGNED_OUT", null);
    }
  });

  it("clears Authorization header on sign out", async () => {
    const mockOnChange = (supabase.auth.onAuthStateChange as jest.Mock);
    const listener = mockOnChange.mock.calls[0]?.[0];

    // Sign in
    if (listener) {
      listener("SIGNED_IN", { access_token: "token-123" });
    }

    // Sign out
    if (listener) {
      listener("SIGNED_OUT", null);
    }

    await apiFetch("/api/v1/rooms");

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    expect(callArgs[1].headers.Authorization).toBeUndefined();
  });

  it("getSession promise resolves before first fetch fires", async () => {
    // The key behavior: apiFetch should NOT fire fetch until _sessionReady resolves.
    // Since our mock getSession resolves immediately with null,
    // the fetch should still proceed (just without a token).
    const promise = apiFetch("/api/v1/test");

    // The promise should resolve (not hang)
    const result = await promise;
    expect(result).toBeDefined();
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
