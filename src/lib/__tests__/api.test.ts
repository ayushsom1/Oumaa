/**
 * Tests for the API client (apiFetch and api helpers).
 *
 * The module under test imports `supabase` from `@/lib/supabase`, which is
 * globally mocked in jest.setup.ts.
 */

// We need to import fresh each time to reset the cached token state.
// But we can't use jest.resetModules() because it breaks the global mocks.
// Instead, we test the module as-is and control fetch behavior.

import { apiFetch, api } from "../api";

beforeEach(() => {
  // Reset fetch mock before each test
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

  it("throws on non-ok response", async () => {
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
    // GET requests don't set method explicitly (defaults to GET)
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
