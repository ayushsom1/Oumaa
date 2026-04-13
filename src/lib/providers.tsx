"use client";

import * as Sentry from "@sentry/nextjs";
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from "@tanstack/react-query";
import { useState, useEffect } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error, query) => {
            // Report all failed queries to Sentry (e.g. "Unable to load subscription plans")
            const msg = (error as Error)?.message ?? "";
            // Skip auth errors (expected when tokens expire)
            if (msg.includes("401") || msg.includes("Not authenticated")) return;

            Sentry.captureException(error, {
              tags: {
                source: "react-query",
                queryKey: Array.isArray(query.queryKey)
                  ? query.queryKey.join(".")
                  : String(query.queryKey),
              },
            });
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            Sentry.captureException(error, {
              tags: { source: "react-query-mutation" },
            });
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,   // 5 min — most data doesn't change often
            gcTime: 30 * 60 * 1000,      // Keep unused cache for 30 min
            retry: (failureCount, error) => {
              // Don't retry more than 2 times
              if (failureCount >= 2) return false;
              // Retry auth errors once — the token may not have been ready
              const msg = (error as Error)?.message ?? "";
              if (msg.includes("401") || msg.includes("Not authenticated")) {
                return true;
              }
              // Retry server errors once
              if (msg.includes("500") || msg.includes("502") || msg.includes("503")) {
                return true;
              }
              return failureCount < 1;
            },
            retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
            refetchOnWindowFocus: false,  // Don't refetch on tab switch
          },
        },
      })
  );

  // Warm up backend on app load to avoid cold start delay on first real request
  useEffect(() => {
    fetch(`${API_URL}/health`, { mode: "cors" }).catch(() => {});
  }, []);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
