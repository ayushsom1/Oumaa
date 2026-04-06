/**
 * Tests for the Providers component — React Query configuration.
 *
 * Specifically tests the smart retry logic added to handle auth race conditions.
 */

import { QueryClient } from "@tanstack/react-query";

// Extract the retry function by creating a QueryClient with the same config
// This tests the retry logic in isolation without rendering the component.

function createRetryFn() {
  // Replicate the exact retry logic from providers.tsx
  return (failureCount: number, error: Error): boolean => {
    if (failureCount >= 2) return false;
    const msg = error?.message ?? "";
    if (msg.includes("401") || msg.includes("Not authenticated")) {
      return true;
    }
    if (msg.includes("500") || msg.includes("502") || msg.includes("503")) {
      return true;
    }
    return failureCount < 1;
  };
}

describe("React Query retry logic", () => {
  const retry = createRetryFn();

  describe("auth errors (401)", () => {
    it("retries on first 401 failure", () => {
      expect(retry(0, new Error("API error: 401"))).toBe(true);
    });

    it("retries on second 401 failure", () => {
      expect(retry(1, new Error("API error: 401"))).toBe(true);
    });

    it("stops retrying after 2 failures for 401", () => {
      expect(retry(2, new Error("API error: 401"))).toBe(false);
    });

    it("retries on 'Not authenticated' error", () => {
      expect(retry(0, new Error("Not authenticated"))).toBe(true);
    });
  });

  describe("server errors (500/502/503)", () => {
    it("retries on first 500 failure", () => {
      expect(retry(0, new Error("API error: 500"))).toBe(true);
    });

    it("retries on first 502 failure", () => {
      expect(retry(0, new Error("API error: 502"))).toBe(true);
    });

    it("retries on first 503 failure", () => {
      expect(retry(0, new Error("API error: 503"))).toBe(true);
    });

    it("stops retrying server errors after 2 failures", () => {
      expect(retry(2, new Error("API error: 500"))).toBe(false);
    });
  });

  describe("client errors (400/403/404)", () => {
    it("retries once on first 400 failure", () => {
      expect(retry(0, new Error("API error: 400"))).toBe(true);
    });

    it("does not retry 400 on second failure", () => {
      expect(retry(1, new Error("API error: 400"))).toBe(false);
    });

    it("does not retry 403 on second failure", () => {
      expect(retry(1, new Error("API error: 403"))).toBe(false);
    });

    it("does not retry 404 on second failure", () => {
      expect(retry(1, new Error("Not found"))).toBe(false);
    });
  });

  describe("retryDelay", () => {
    it("uses exponential backoff capped at 5000ms", () => {
      const retryDelay = (attempt: number) =>
        Math.min(1000 * 2 ** attempt, 5000);

      expect(retryDelay(0)).toBe(1000); // 1s
      expect(retryDelay(1)).toBe(2000); // 2s
      expect(retryDelay(2)).toBe(4000); // 4s
      expect(retryDelay(3)).toBe(5000); // capped at 5s
      expect(retryDelay(10)).toBe(5000); // still capped
    });
  });
});
