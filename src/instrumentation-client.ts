// This file configures the initialization of Sentry on the client (browser).
// It must be named instrumentation-client.ts for Next.js 15+ to auto-load it.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Performance Monitoring — 10% in prod to stay within free tier limits
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,

  // Session Replay — 100% on errors, 0% normal sessions (saves quota)
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1.0,

  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      maskAllInputs: true,
      blockAllMedia: true,
    }),
    Sentry.browserTracingIntegration(),
  ],

  // Filter out noisy errors that aren't actionable
  beforeSend(event) {
    const message = event.exception?.values?.[0]?.value || "";
    const type = event.exception?.values?.[0]?.type || "";

    // Browser/extension noise
    if (message.includes("ResizeObserver loop")) return null;
    if (message.includes("Network request failed")) return null;
    if (message.includes("Load failed")) return null;
    if (message.includes("Failed to fetch")) return null;
    if (message.includes("AbortError")) return null;
    if (message.includes("cancelled")) return null;
    if (type === "ChunkLoadError") return null;

    // Ignore 401s — expected when tokens expire
    if (message.includes("401")) return null;

    return event;
  },

  // Filter out noisy transactions to save quota
  beforeSendTransaction(event) {
    // Skip health check pings
    if (event.transaction?.includes("/health")) return null;
    return event;
  },

  // Environment tagging
  environment: process.env.NODE_ENV,

  // Only enable when DSN is configured
  enabled: !!process.env.NEXT_PUBLIC_SENTRY_DSN,
});

// Instrument router navigations for performance tracing
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
