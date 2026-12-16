"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import posthog from "posthog-js";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    posthog.captureException(error);
    console.error(error);
  }, [error]);

  return (
    // global-error must include html and body tags
    <html>
      <body>
        <div>
          <h2>Something went wrong!</h2>
          <button
            onClick={
              // Attempt to recover by re-fetching and re-rendering the segment
              () => retry()
            }
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
