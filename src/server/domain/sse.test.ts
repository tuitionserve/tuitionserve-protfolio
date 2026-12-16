import { afterEach, describe, expect, it, vi } from "vitest";
import { createManagedSseResponse } from "./sse";

describe("createManagedSseResponse", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("emits retry directive, heartbeats, and closes cleanly before Vercel 300s timeout", async () => {
    vi.useFakeTimers();
    const ac = new AbortController();
    const unsubscribe = vi.fn();

    const response = createManagedSseResponse(ac.signal, ({ send }) => {
      send("data: {\"id\":\"m1\"}\n\n");
      return unsubscribe;
    });

    expect(response.headers.get("Content-Type")).toBe("text/event-stream");
    const reader = response.body!.getReader();
    const decoder = new TextDecoder();

    const first = await reader.read();
    expect(decoder.decode(first.value)).toContain("retry: 2000\n\n");

    const second = await reader.read();
    expect(decoder.decode(second.value)).toContain("data: {\"id\":\"m1\"}\n\n");

    vi.advanceTimersByTime(25_000);
    const ping = await reader.read();
    expect(decoder.decode(ping.value)).toBe(": ping\n\n");

    // Advances past the 240s graceful close boundary; drain any queued heartbeat pings until EOF
    vi.advanceTimersByTime(215_000);
    let closed = await reader.read();
    while (!closed.done) {
      expect(decoder.decode(closed.value)).toBe(": ping\n\n");
      closed = await reader.read();
    }
    expect(closed.done).toBe(true);
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("unsubscribes and closes on client abort", async () => {
    const ac = new AbortController();
    const unsubscribe = vi.fn();

    const response = createManagedSseResponse(ac.signal, () => unsubscribe);
    const reader = response.body!.getReader();
    await reader.read(); // retry directive

    ac.abort();
    const ended = await reader.read();
    expect(ended.done).toBe(true);
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
