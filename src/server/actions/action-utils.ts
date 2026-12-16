import { parseNumericFeeInput } from "@/lib/rates";

// Not a "use server" module — a plain sync helper shared by several
// server action files. Server Actions files can only export async
// functions, so this can't live alongside them.
//
// Joins the full path with dots (e.g. "students.0.subjectIds") rather
// than just the first segment — identical to the old behavior for every
// flat field (a single-segment path joins to itself), but lets a nested
// array field (like a per-student block) surface an error keyed to the
// exact student/field a form can look up, instead of everything
// collapsing onto one generic top-level key.
export function fieldErrorsFrom(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function parsePostingScheduleAndFee(formData: FormData):
  | {
      ok: true;
      monthlyFeeNpr: number | null;
      feeNegotiable: boolean;
      scheduleText: string | null;
      slots: unknown;
    }
  | { ok: false; error: string; fieldErrors?: Record<string, string> } {
  const rawFee = String(formData.get("monthlyFeeNpr") ?? "").trim();
  let monthlyFeeNpr: number | null = null;
  if (rawFee.length > 0) {
    monthlyFeeNpr = parseNumericFeeInput(rawFee);
    if (monthlyFeeNpr === null) {
      return {
        ok: false,
        error: "Please fix the highlighted fields.",
        fieldErrors: { monthlyFeeNpr: "Enter a valid monthly salary/fee amount in NPR." },
      };
    }
  }

  const feeNegotiable = String(formData.get("feeNegotiable") ?? "").toLowerCase() === "true";
  const scheduleText = String(formData.get("scheduleText") ?? "").trim() || null;

  let slots: unknown = [];
  const rawSlots = formData.get("slotsJson");
  if (rawSlots !== null && String(rawSlots).trim() !== "") {
    try {
      slots = JSON.parse(String(rawSlots));
    } catch {
      return { ok: false, error: "Invalid form data." };
    }
  }

  return { ok: true, monthlyFeeNpr, feeNegotiable, scheduleText, slots };
}
