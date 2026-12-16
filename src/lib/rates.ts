import { DAYS_OF_WEEK, catalogLabel } from "./catalog";

export const NEB_GRADE_RATES = [
  ["Pre-Nursery, LKG & UKG", "Rs. 5,000–6,000"],
  ["Class 1–5", "Rs. 5,000–6,000"],
  ["Class 6", "Rs. 6,000"],
  ["Class 7", "Rs. 7,000–8,000"],
  ["Class 8", "Rs. 8,000–9,000"],
  ["Class 9", "Rs. 9,000–10,000"],
  ["Class 10 (Full Academic Year)", "Rs. 10,000"],
  ["Class 10 (After Kartik)", "Rs. 12,000 onwards"],
  ["Class 10 (Experienced Teacher)", "Up to Rs. 15,000"],
] as const;

export const NEB_PLUS_TWO_RATES = [
  ["One Subject", "Rs. 12,000–15,000"],
  ["Two Subjects", "Rs. 15,000–18,000"],
  ["Three Subjects", "Rs. 16,000–20,000+"],
  ["All Subjects / Complete Guidance", "Rs. 20,000+"],
] as const;

export interface GradeRateInfo {
  minMonthlyNpr: number | null;
  rangeLabel: string;
}

const FIXED_GRADE_RATES: Record<string, GradeRateInfo> = {
  pg: { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  nursery: { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  lkg: { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  ukg: { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  "grade-1": { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  "grade-2": { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  "grade-3": { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  "grade-4": { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  "grade-5": { minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" },
  "grade-6": { minMonthlyNpr: 6000, rangeLabel: "Rs. 6,000" },
  "grade-7": { minMonthlyNpr: 7000, rangeLabel: "Rs. 7,000–8,000" },
  "grade-8": { minMonthlyNpr: 8000, rangeLabel: "Rs. 8,000–9,000" },
  "grade-9": { minMonthlyNpr: 9000, rangeLabel: "Rs. 9,000–10,000" },
  "grade-10": { minMonthlyNpr: 10000, rangeLabel: "Rs. 10,000–15,000" },
};

export function getGradeRateInfo(gradeId: string, subjectIds: readonly string[] = []): GradeRateInfo {
  const fixed = FIXED_GRADE_RATES[gradeId];
  if (fixed) return fixed;

  if (gradeId === "grade-11" || gradeId === "grade-12") {
    const normalized = Array.from(
      new Set(subjectIds.map((s) => s.trim().toLowerCase()).filter(Boolean)),
    );
    if (normalized.includes("all-subjects") || normalized.length >= 4) {
      return { minMonthlyNpr: 20000, rangeLabel: "Rs. 20,000+" };
    }
    if (normalized.length === 3) {
      return { minMonthlyNpr: 16000, rangeLabel: "Rs. 16,000–20,000+" };
    }
    if (normalized.length === 2) {
      return { minMonthlyNpr: 15000, rangeLabel: "Rs. 15,000–18,000" };
    }
    return { minMonthlyNpr: 12000, rangeLabel: "Rs. 12,000–15,000" };
  }

  return { minMonthlyNpr: null, rangeLabel: "Negotiable" };
}

export function getMinimumMonthlyFeeNpr(
  students: ReadonlyArray<{ gradeId: string; subjectIds?: readonly string[] }>,
): number | null {
  let maxMin: number | null = null;
  for (const student of students) {
    const { minMonthlyNpr } = getGradeRateInfo(student.gradeId, student.subjectIds ?? []);
    if (minMonthlyNpr !== null && (maxMin === null || minMonthlyNpr > maxMin)) {
      maxMin = minMonthlyNpr;
    }
  }
  return maxMin;
}

export function parseNumericFeeInput(raw: unknown): number | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw > 0 && raw <= 1_000_000 ? Math.round(raw) : null;
  }
  if (typeof raw !== "string") return null;
  const cleaned = raw
    .trim()
    .replace(/^(?:rs\.?|npr)\s*/i, "")
    .replace(/[\s,]+/g, "");
  if (!/^\d+$/.test(cleaned)) return null;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 1_000_000) return null;
  return parsed;
}

export function formatNpr(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-US")}`;
}

export function formatMonthlySalaryDisplay(input: {
  monthlyFeeNpr?: number | null;
  feeNegotiable?: boolean;
  postingType?: string | null;
  gradeId: string;
  gradeIds?: string[];
  subjectIds: string[];
}): string {
  if (typeof input.monthlyFeeNpr === "number" && input.monthlyFeeNpr > 0) {
    const base = `${formatNpr(input.monthlyFeeNpr)} / month`;
    return input.feeNegotiable ? `${base} (Negotiable)` : base;
  }
  if (input.feeNegotiable) {
    return "Negotiable";
  }
  if (input.postingType === "SCHOOL") {
    return "Negotiable";
  }

  const gradeList = input.gradeIds && input.gradeIds.length > 0 ? input.gradeIds : [input.gradeId];
  let bestRate: GradeRateInfo | null = null;
  for (const gid of gradeList) {
    const info = getGradeRateInfo(gid, input.subjectIds);
    if (
      info.minMonthlyNpr !== null &&
      (bestRate === null || bestRate.minMonthlyNpr === null || info.minMonthlyNpr > bestRate.minMonthlyNpr)
    ) {
      bestRate = info;
    }
  }
  if (bestRate && bestRate.minMonthlyNpr !== null) {
    return `${bestRate.rangeLabel} / month`;
  }
  return "Negotiable";
}

export function formatVacancySchedule(
  scheduleText?: string | null,
  availability?: ReadonlyArray<{ dayOfWeek: string; startTime: string; endTime: string }>,
  options?: { maxSlots?: number; emptyFallback?: string },
): string {
  const trimmed = scheduleText?.trim();
  if (trimmed) return trimmed;

  if (availability && availability.length > 0) {
    const maxSlots = options?.maxSlots;
    const shown = maxSlots ? availability.slice(0, maxSlots) : availability;
    const base = shown
      .map((s) => `${catalogLabel(DAYS_OF_WEEK, s.dayOfWeek)} ${s.startTime}-${s.endTime}`)
      .join(" · ");
    const remaining = maxSlots && availability.length > maxSlots ? ` +${availability.length - maxSlots} more` : "";
    return `${base}${remaining}`;
  }

  return options?.emptyFallback ?? "Flexible — discuss upon selection";
}

export function validateSalaryAndScheduleInput(input: {
  monthlyFeeInput: string;
  feeNegotiable: boolean;
  scheduleText: string;
  minRateNpr: number | null;
}): { ok: true } | { ok: false; error: string; fieldErrors: Record<string, string> } {
  const trimmedFee = input.monthlyFeeInput.trim();
  if (trimmedFee.length > 0) {
    const parsedFee = parseNumericFeeInput(trimmedFee);
    if (parsedFee === null) {
      const msg = "Enter a valid monthly salary/fee amount in NPR.";
      return { ok: false, error: msg, fieldErrors: { monthlyFeeNpr: msg } };
    }
    if (input.minRateNpr !== null && parsedFee < input.minRateNpr) {
      const msg = `Minimum rate for the selected class is ${formatNpr(input.minRateNpr)}/month. Enter ${formatNpr(input.minRateNpr)} or higher.`;
      return { ok: false, error: msg, fieldErrors: { monthlyFeeNpr: msg } };
    }
  } else if (input.minRateNpr !== null) {
    const msg = `Minimum rate for the selected class is ${formatNpr(input.minRateNpr)}/month.`;
    return { ok: false, error: msg, fieldErrors: { monthlyFeeNpr: msg } };
  } else if (!input.feeNegotiable) {
    const msg = "Enter a monthly salary/fee or check Negotiable.";
    return { ok: false, error: msg, fieldErrors: { monthlyFeeNpr: msg } };
  }

  if (input.scheduleText.trim().length < 3) {
    const msg = "Enter your preferred schedule (at least 3 characters).";
    return { ok: false, error: msg, fieldErrors: { scheduleText: msg } };
  }

  return { ok: true };
}
