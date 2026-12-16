import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs"
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http"
import { SeverityNumber, type Logger } from "@opentelemetry/api-logs"
import { resourceFromAttributes } from "@opentelemetry/resources"

// Server-only (Node.js runtime). A dedicated logger for PostHog Logs: only lines emitted through
// `getPostHogLogger()` are exported. The app's existing console output is not routed here.
export { SeverityNumber }

let loggerProvider: LoggerProvider | null | undefined

function getLoggerProvider(): LoggerProvider | null {
  if (loggerProvider !== undefined) return loggerProvider

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim()
  if (!token || !host) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This warning stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured"
      )
    }
    loggerProvider = null
    return loggerProvider
  }

  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "pro-nextjs" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeoutMillis: 3000,
        }),
      }),
    ],
  })
  return loggerProvider
}

// Returns a logger from the LoggerProvider built above (not the global `logs` API), or null when
// PostHog is not configured.
export function getPostHogLogger(): Logger | null {
  return getLoggerProvider()?.getLogger("pro-nextjs") ?? null
}

// Flush with a short bound; never throws, so log delivery can't fail or stall the app's own work.
export async function flushPostHogLogs(): Promise<void> {
  try {
    await Promise.race([
      loggerProvider?.forceFlush(),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ])
  } catch {
    // Ignore delivery errors.
  }
}

export function flushLogsOnSigterm(): void {
  process.once("SIGTERM", () => {
    void shutdownPostHogLogs()
  })
}

async function shutdownPostHogLogs(): Promise<void> {
  try {
    await Promise.race([
      loggerProvider?.shutdown(),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ])
  } catch {
    // Ignore delivery errors.
  }
}
