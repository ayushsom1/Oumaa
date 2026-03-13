import { createBrowserClient } from "@supabase/ssr";

// Direct singleton — no Proxy overhead on every property access
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
