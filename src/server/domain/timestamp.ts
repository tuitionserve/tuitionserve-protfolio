import { Timestamp } from "firebase-admin/firestore";

/** Firestore Timestamp millisecond bounds (0001-01-01T00:00:00.000Z .. 9999-12-31T23:59:59.999Z). */
export const MIN_FIRESTORE_TIMESTAMP_MS = -62_135_596_800_000;
export const MAX_FIRESTORE_TIMESTAMP_MS = 253_402_300_799_999;

/**
 * Parse a safe integer timestamp in milliseconds within Firestore Timestamp bounds.
 * Returns null if the input is empty, non-integer, unsafe, or out of bounds.
 */
export function parseSafeTimestampMillis(raw: unknown): number | null {
  let num: number;
  if (typeof raw === "number") {
    num = raw;
  } else if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    num = Number(trimmed);
  } else {
    return null;
  }

  if (
    !Number.isSafeInteger(num) ||
    num < MIN_FIRESTORE_TIMESTAMP_MS ||
    num > MAX_FIRESTORE_TIMESTAMP_MS
  ) {
    return null;
  }
  return num;
}

/** Construct a Firestore Timestamp when raw is a safe integer within bounds; otherwise null. */
export function safeTimestampFromMillis(raw: unknown): Timestamp | null {
  const millis = parseSafeTimestampMillis(raw);
  return millis === null ? null : Timestamp.fromMillis(millis);
}
