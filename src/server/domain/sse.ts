const STREAM_MAX_LIFETIME_MS = 240_000;
const HEARTBEAT_INTERVAL_MS = 25_000;

/**
 * Wraps an SSE ReadableStream with a keepalive heartbeat, abort cleanup, and a
 * graceful close before Vercel's 300s serverless execution timeout so browsers
 * auto-reconnect via EventSource without triggering 5xx timeout errors.
 */
export function createManagedSseResponse(
  signal: AbortSignal,
  subscribe: (ctx: {
    send: (chunk: string) => void;
    isClosed: () => boolean;
  }) => () => void,
): Response {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      let unsubscribe = () => {};

      const cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        clearTimeout(maxLifetime);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // Stream already closed.
        }
      };

      const send = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };

      send("retry: 2000\n\n");

      const heartbeat = setInterval(() => {
        send(": ping\n\n");
      }, HEARTBEAT_INTERVAL_MS);

      const maxLifetime = setTimeout(cleanup, STREAM_MAX_LIFETIME_MS);

      unsubscribe = subscribe({
        send,
        isClosed: () => closed,
      });

      signal.addEventListener("abort", cleanup, { once: true });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
