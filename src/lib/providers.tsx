"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,   // 5 min — most data doesn't change often
            gcTime: 30 * 60 * 1000,      // Keep unused cache for 30 min
            retry: 1,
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
