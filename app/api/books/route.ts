import { after } from "next/server";
import { flushPostHogLogs, getPostHogLogger, SeverityNumber } from "@/lib/posthog-logs";

export async function GET() {
  getPostHogLogger()?.emit({
    body: "books_api_requested",
    severityNumber: SeverityNumber.INFO,
    attributes: { endpoint: "/api/books", method: "GET" },
  });
  // Flush after the response is sent so delivery never delays it.
  after(() => flushPostHogLogs());

  return new Response(JSON.stringify({ message: "Hello" }));
}
