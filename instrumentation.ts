import type { Instrumentation } from "next"

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return

  // Long-lived client created at server start: its exception autocapture registers the
  // uncaughtException / unhandledRejection handlers once for the whole process.
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
  if (token) {
    try {
      const { PostHog } = await import("posthog-node")
      new PostHog(token, {
        host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
        enableExceptionAutocapture: true,
      })
    } catch {
      // Error reporting must never break boot.
    }
  }

  try {
    const { getPostHogLogger, flushLogsOnSigterm, SeverityNumber } = await import("./lib/posthog-logs")
    // Emit and move on: never wait on delivery before the app starts serving.
    getPostHogLogger()?.emit({
      body: "server_started",
      severityNumber: SeverityNumber.INFO,
      attributes: { node_env: process.env.NODE_ENV ?? "unknown" },
    })
    // Flush buffered log lines only at shutdown.
    flushLogsOnSigterm()
  } catch {
    // Log export must never break boot.
  }
}

// Next.js calls this hook when a Server Component, Route Handler or Server Action throws.
export const onRequestError: Instrumentation.onRequestError = async (err, request) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
  if (!token) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This warning stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured")
    }
    return
  }

  try {
    const { PostHog } = await import("posthog-node")
    // Request handlers are short-lived, so send immediately and await the send with a short timeout.
    const posthog = new PostHog(token, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      flushAt: 1,
      flushInterval: 0,
      requestTimeout: 2000,
      fetchRetryCount: 0,
    })
    posthog.captureException(err, {
      properties: {
        request_path: request.path,
        request_method: request.method,
      },
    })
    await posthog.shutdown(3000)

    const { flushPostHogLogs, getPostHogLogger, SeverityNumber } = await import("./lib/posthog-logs")
    getPostHogLogger()?.emit({
      body: "request_error",
      severityNumber: SeverityNumber.ERROR,
      attributes: { request_path: request.path, request_method: request.method },
    })
    await flushPostHogLogs()
  } catch {
    // Error reporting must never fail the app's own work.
  }
}
