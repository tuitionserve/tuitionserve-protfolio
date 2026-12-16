import { describe, expect, it } from "vitest";
import {
  formatMonthlySalaryDisplay,
  formatNpr,
  formatVacancySchedule,
  getGradeRateInfo,
  getMinimumMonthlyFeeNpr,
  parseNumericFeeInput,
  validateSalaryAndScheduleInput,
} from "./rates";

describe("rates helper", () => {
  it("maps every NEB grade to its rate-sheet minimum and range label", () => {
    expect(getGradeRateInfo("pg")).toEqual({ minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" });
    expect(getGradeRateInfo("ukg")).toEqual({ minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" });
    expect(getGradeRateInfo("grade-1")).toEqual({ minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" });
    expect(getGradeRateInfo("grade-5")).toEqual({ minMonthlyNpr: 5000, rangeLabel: "Rs. 5,000–6,000" });
    expect(getGradeRateInfo("grade-6")).toEqual({ minMonthlyNpr: 6000, rangeLabel: "Rs. 6,000" });
    expect(getGradeRateInfo("grade-7")).toEqual({ minMonthlyNpr: 7000, rangeLabel: "Rs. 7,000–8,000" });
    expect(getGradeRateInfo("grade-8")).toEqual({ minMonthlyNpr: 8000, rangeLabel: "Rs. 8,000–9,000" });
    expect(getGradeRateInfo("grade-9")).toEqual({ minMonthlyNpr: 9000, rangeLabel: "Rs. 9,000–10,000" });
    expect(getGradeRateInfo("grade-10")).toEqual({ minMonthlyNpr: 10000, rangeLabel: "Rs. 10,000–15,000" });
  });

  it("maps Grade 11 and 12 by subject count and handles all-subjects", () => {
    expect(getGradeRateInfo("grade-11", [])).toEqual({ minMonthlyNpr: 12000, rangeLabel: "Rs. 12,000–15,000" });
    expect(getGradeRateInfo("grade-11", ["physics"])).toEqual({
      minMonthlyNpr: 12000,
      rangeLabel: "Rs. 12,000–15,000",
    });
    expect(getGradeRateInfo("grade-12", ["physics", "chemistry"])).toEqual({
      minMonthlyNpr: 15000,
      rangeLabel: "Rs. 15,000–18,000",
    });
    expect(getGradeRateInfo("grade-11", ["physics", "chemistry", "mathematics"])).toEqual({
      minMonthlyNpr: 16000,
      rangeLabel: "Rs. 16,000–20,000+",
    });
    expect(getGradeRateInfo("grade-12", ["physics", "chemistry", "mathematics", "biology"])).toEqual({
      minMonthlyNpr: 20000,
      rangeLabel: "Rs. 20,000+",
    });
    expect(getGradeRateInfo("grade-11", ["all-subjects"])).toEqual({
      minMonthlyNpr: 20000,
      rangeLabel: "Rs. 20,000+",
    });
  });

  it("returns null minimum for bachelor-level and unknown grades", () => {
    expect(getGradeRateInfo("bachelor-level")).toEqual({ minMonthlyNpr: null, rangeLabel: "Negotiable" });
    expect(getGradeRateInfo("")).toEqual({ minMonthlyNpr: null, rangeLabel: "Negotiable" });
  });

  it("computes multi-student minimum as the highest fixed-rate student minimum", () => {
    expect(
      getMinimumMonthlyFeeNpr([
        { gradeId: "grade-5", subjectIds: ["mathematics"] },
        { gradeId: "grade-8", subjectIds: ["science"] },
      ]),
    ).toBe(8000);

    expect(
      getMinimumMonthlyFeeNpr([
        { gradeId: "grade-6", subjectIds: ["english"] },
        { gradeId: "grade-11", subjectIds: ["physics", "chemistry"] },
      ]),
    ).toBe(15000);

    expect(getMinimumMonthlyFeeNpr([{ gradeId: "bachelor-level", subjectIds: ["economics"] }])).toBeNull();
  });

  it("parses pasted numeric fee inputs cleanly and rejects invalid strings", () => {
    expect(parseNumericFeeInput("8000")).toBe(8000);
    expect(parseNumericFeeInput("10,000")).toBe(10000);
    expect(parseNumericFeeInput("Rs. 12,500")).toBe(12500);
    expect(parseNumericFeeInput("  15000 ")).toBe(15000);
    expect(parseNumericFeeInput(9500)).toBe(9500);
    expect(parseNumericFeeInput("")).toBeNull();
    expect(parseNumericFeeInput("   ")).toBeNull();
    expect(parseNumericFeeInput("0")).toBeNull();
    expect(parseNumericFeeInput("-500")).toBeNull();
    expect(parseNumericFeeInput("negotiable")).toBeNull();
    expect(parseNumericFeeInput("12abc")).toBeNull();
  });

  it("formats NPR amounts and salary display labels with fallbacks", () => {
    expect(formatNpr(8000)).toBe("Rs. 8,000");

    expect(
      formatMonthlySalaryDisplay({
        monthlyFeeNpr: 9500,
        feeNegotiable: false,
        postingType: "HOME_TUITION",
        gradeId: "grade-8",
        subjectIds: ["mathematics"],
      }),
    ).toBe("Rs. 9,500 / month");

    expect(
      formatMonthlySalaryDisplay({
        monthlyFeeNpr: 8000,
        feeNegotiable: true,
        postingType: "HOME_TUITION",
        gradeId: "grade-8",
        subjectIds: ["mathematics"],
      }),
    ).toBe("Rs. 8,000 / month (Negotiable)");

    expect(
      formatMonthlySalaryDisplay({
        monthlyFeeNpr: null,
        feeNegotiable: true,
        postingType: "SCHOOL",
        gradeId: "grade-10",
        subjectIds: ["science"],
      }),
    ).toBe("Negotiable");

    // Legacy HOME_TUITION without stored fee falls back to rate-sheet range
    expect(
      formatMonthlySalaryDisplay({
        monthlyFeeNpr: null,
        feeNegotiable: false,
        postingType: "HOME_TUITION",
        gradeId: "grade-8",
        subjectIds: ["mathematics"],
      }),
    ).toBe("Rs. 8,000–9,000 / month");

    // Legacy SCHOOL or bachelor without stored fee falls back to Negotiable
    expect(
      formatMonthlySalaryDisplay({
        monthlyFeeNpr: null,
        feeNegotiable: false,
        postingType: "SCHOOL",
        gradeId: "grade-8",
        subjectIds: ["mathematics"],
      }),
    ).toBe("Negotiable");

    expect(
      formatMonthlySalaryDisplay({
        monthlyFeeNpr: null,
        feeNegotiable: false,
        postingType: "HOME_TUITION",
        gradeId: "bachelor-level",
        subjectIds: ["economics"],
      }),
    ).toBe("Negotiable");
  });

  it("formats free-text schedules and falls back to legacy availability slots", () => {
    expect(formatVacancySchedule("Sun–Fri, 5:00 PM – 7:00 PM", [])).toBe("Sun–Fri, 5:00 PM – 7:00 PM");

    expect(
      formatVacancySchedule(null, [
        { dayOfWeek: "SUN", startTime: "17:00", endTime: "19:00" },
        { dayOfWeek: "MON", startTime: "17:00", endTime: "19:00" },
      ]),
    ).toBe("Sunday 17:00-19:00 · Monday 17:00-19:00");

    expect(
      formatVacancySchedule(
        null,
        [
          { dayOfWeek: "SUN", startTime: "17:00", endTime: "19:00" },
          { dayOfWeek: "MON", startTime: "17:00", endTime: "19:00" },
          { dayOfWeek: "TUE", startTime: "17:00", endTime: "19:00" },
          { dayOfWeek: "WED", startTime: "17:00", endTime: "19:00" },
        ],
        { maxSlots: 3 },
      ),
    ).toBe("Sunday 17:00-19:00 · Monday 17:00-19:00 · Tuesday 17:00-19:00 +1 more");

    expect(formatVacancySchedule("", [], { emptyFallback: "Flexible — discuss upon selection" })).toBe(
      "Flexible — discuss upon selection",
    );
  });

  it("validates client-side salary and schedule inputs consistently", () => {
    expect(
      validateSalaryAndScheduleInput({
        monthlyFeeInput: "10,000",
        feeNegotiable: false,
        scheduleText: "Sun-Fri, 5 PM - 7 PM",
        minRateNpr: 8000,
      }),
    ).toEqual({ ok: true });

    const belowMin = validateSalaryAndScheduleInput({
      monthlyFeeInput: "7500",
      feeNegotiable: true,
      scheduleText: "Sun-Fri, 5 PM",
      minRateNpr: 8000,
    });
    expect(belowMin.ok).toBe(false);
    if (!belowMin.ok) {
      expect(belowMin.fieldErrors.monthlyFeeNpr).toContain("Rs. 8,000");
    }

    const noFeeForBachelor = validateSalaryAndScheduleInput({
      monthlyFeeInput: "",
      feeNegotiable: false,
      scheduleText: "Morning 7-9 AM",
      minRateNpr: null,
    });
    expect(noFeeForBachelor.ok).toBe(false);
    if (!noFeeForBachelor.ok) {
      expect(noFeeForBachelor.fieldErrors.monthlyFeeNpr).toBeDefined();
    }

    expect(
      validateSalaryAndScheduleInput({
        monthlyFeeInput: "",
        feeNegotiable: true,
        scheduleText: "Morning 7-9 AM",
        minRateNpr: null,
      }),
    ).toEqual({ ok: true });

    const badSchedule = validateSalaryAndScheduleInput({
      monthlyFeeInput: "8000",
      feeNegotiable: false,
      scheduleText: "  ",
      minRateNpr: 8000,
    });
    expect(badSchedule.ok).toBe(false);
    if (!badSchedule.ok) {
      expect(badSchedule.fieldErrors.scheduleText).toBeDefined();
    }
  });
});
