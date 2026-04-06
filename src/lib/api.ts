import { supabase } from "./supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ── Auth token management ──
// The initial getSession() is async. We store the promise so that the very
// first apiFetch call can await it — eliminating the race condition where
// a request fires before the token is available.
let _cachedToken: string | null = null;
let _sessionReady: Promise<void>;

_sessionReady = supabase.auth
  .getSession()
  .then(({ data: { session } }) => {
    _cachedToken = session?.access_token ?? null;
  })
  .catch(() => {
    _cachedToken = null;
  });

supabase.auth.onAuthStateChange((_event, session) => {
  _cachedToken = session?.access_token ?? null;
  // After the first auth state change, the token is always synchronously
  // available so future calls don't need to await the promise.
  _sessionReady = Promise.resolve();
});

async function getAuthHeaders(): Promise<Record<string, string>> {
  // Wait for the initial session to be fetched (no-op after first resolve)
  await _sessionReady;
  if (!_cachedToken) return {};
  return { Authorization: `Bearer ${_cachedToken}` };
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `API error: ${res.status}`);
  }

  return res.json();
}

export const api = {
  get: <T>(path: string) => apiFetch<T>(path),
  post: <T>(path: string, data?: unknown) =>
    apiFetch<T>(path, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    }),
  put: <T>(path: string, data?: unknown) =>
    apiFetch<T>(path, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    }),
  delete: <T>(path: string) => apiFetch<T>(path, { method: "DELETE" }),
};
