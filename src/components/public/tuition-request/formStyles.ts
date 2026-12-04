export const inputClass =
  "border border-outline-variant rounded-lg p-3 font-body-sm text-body-sm outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 w-full";
export const labelClass = "font-label-md text-label-md text-on-surface-variant";
export const errorTextClass = "font-body-sm text-body-sm text-error mt-1";
export const fieldWrapClass = "flex flex-col gap-2";
export const sectionClass = "bg-surface-container-lowest border border-surface-variant rounded-xl p-lg flex flex-col gap-4";

export function extractSlotFieldError(fieldErrors: Record<string, string>): string | null {
  if (fieldErrors.slots) return fieldErrors.slots;
  const nested = Object.entries(fieldErrors).find(([key]) => key.startsWith("slots."));
  return nested?.[1] ?? null;
}

export function hasInvalidSlotTimes(slots: ReadonlyArray<{ startTime: string; endTime: string }>): boolean {
  return slots.some((slot) => !slot.startTime || !slot.endTime || slot.endTime <= slot.startTime);
}
