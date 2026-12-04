import { Timestamp } from "firebase-admin/firestore";
import { describe, expect, it } from "vitest";
import { decodeCursor } from "@/server/domain/pagination";
import {
  MAX_FIRESTORE_TIMESTAMP_MS,
  MIN_FIRESTORE_TIMESTAMP_MS,
  parseSafeTimestampMillis,
  safeTimestampFromMillis,
} from "@/server/domain/timestamp";

describe("parseSafeTimestampMillis and safeTimestampFromMillis", () => {
  it("accepts safe integers within Firestore Timestamp bounds", () => {
    expect(parseSafeTimestampMillis(0)).toBe(0);
    expect(parseSafeTimestampMillis("0")).toBe(0);
    expect(parseSafeTimestampMillis("1700000000000")).toBe(1700000000000);
    expect(parseSafeTimestampMillis(MIN_FIRESTORE_TIMESTAMP_MS)).toBe(MIN_FIRESTORE_TIMESTAMP_MS);
    expect(parseSafeTimestampMillis(MAX_FIRESTORE_TIMESTAMP_MS)).toBe(MAX_FIRESTORE_TIMESTAMP_MS);

    const ts = safeTimestampFromMillis(1700000000000);
    expect(ts).toBeInstanceOf(Timestamp);
    expect(ts?.toMillis()).toBe(1700000000000);
  });

  it("rejects out-of-range, non-integer, empty, or non-finite values without throwing", () => {
    const invalidInputs: unknown[] = [
      "",
      "   ",
      "abc",
      "12.34",
      "1e25",
      1e25,
      "9999999999999999",
      MAX_FIRESTORE_TIMESTAMP_MS + 1,
      MIN_FIRESTORE_TIMESTAMP_MS - 1,
      Number.POSITIVE_INFINITY,
      Number.NaN,
      null,
      undefined,
    ];

    for (const input of invalidInputs) {
      expect(parseSafeTimestampMillis(input)).toBeNull();
      expect(safeTimestampFromMillis(input)).toBeNull();
    }
  });
});

describe("decodeCursor", () => {
  it("parses valid cursor tokens and rejects out-of-range or malformed timestamps", () => {
    expect(decodeCursor("1700000000000_doc123")).toEqual({
      millis: 1700000000000,
      docId: "doc123",
    });

    expect(decodeCursor("9999999999999999_abc")).toBeNull();
    expect(decodeCursor("1e25_abc")).toBeNull();
    expect(decodeCursor("_abc")).toBeNull();
    expect(decodeCursor("1700000000000_")).toBeNull();
    expect(decodeCursor("invalid")).toBeNull();
  });
});
