import { describe, expect, it } from "vitest";
import { tuitionRequestSchema } from "./parent-request-schema";
import { schoolVacancySchema } from "./school-vacancy-schema";

function baseTuitionPayload(overrides: Record<string, unknown> = {}) {
  return {
    parentFullName: "Sita Adhikari",
    parentPhone: "9800000001",
    parentEmail: null,
    students: [
      {
        studentFullName: "Aarav Adhikari",
        gradeId: "grade-8",
        schoolName: null,
        subjectIds: ["mathematics"],
        currentProgram: null,
        currentYearOrSemester: null,
      },
    ],
    tutorGenderPreference: "ANY" as const,
    locationId: "ward-10",
    tutorVisibleLocality: "New Baneshwor",
    exactAddress: "House 42, Baneshwor",
    monthlyFeeNpr: 8000,
    feeNegotiable: false,
    scheduleText: "Sun–Fri, 5:00 PM – 7:00 PM",
    slots: [],
    notes: null,
    ...overrides,
  };
}

function baseSchoolPayload(overrides: Record<string, unknown> = {}) {
  return {
    institutionName: "Everest Academy",
    contactPersonName: "Ramesh Karki",
    contactPhone: "9801112233",
    contactEmail: null,
    subjectId: "mathematics",
    gradeId: "grade-10",
    locationId: "ward-10",
    tutorVisibleLocality: "Patan",
    exactAddress: "Pulchowk Road, Lalitpur",
    monthlyFeeNpr: null,
    feeNegotiable: true,
    scheduleText: "Sun–Fri, 9:00 AM – 3:00 PM",
    slots: [],
    notes: null,
    ...overrides,
  };
}

describe("tuitionRequestSchema rate-sheet & schedule validation", () => {
  it("accepts Class 8 at the Rs. 8,000 rate-sheet minimum and higher amounts", () => {
    expect(tuitionRequestSchema.safeParse(baseTuitionPayload({ monthlyFeeNpr: 8000 })).success).toBe(true);
    expect(
      tuitionRequestSchema.safeParse(baseTuitionPayload({ monthlyFeeNpr: 10500, feeNegotiable: true })).success,
    ).toBe(true);
  });

  it("rejects Class 8 below Rs. 8,000 even if feeNegotiable is checked", () => {
    const belowMin = tuitionRequestSchema.safeParse(
      baseTuitionPayload({ monthlyFeeNpr: 7500, feeNegotiable: true }),
    );
    expect(belowMin.success).toBe(false);
    if (!belowMin.success) {
      expect(belowMin.error.issues.some((i) => i.path.includes("monthlyFeeNpr"))).toBe(true);
    }

    const missingFee = tuitionRequestSchema.safeParse(
      baseTuitionPayload({ monthlyFeeNpr: null, feeNegotiable: true }),
    );
    expect(missingFee.success).toBe(false);
  });

  it("enforces Grade 11/12 subject-count minimums and Class 10 baseline 10,000", () => {
    const class10Low = tuitionRequestSchema.safeParse(
      baseTuitionPayload({
        students: [
          {
            studentFullName: "Aarav",
            gradeId: "grade-10",
            schoolName: null,
            subjectIds: ["mathematics"],
            currentProgram: null,
            currentYearOrSemester: null,
          },
        ],
        monthlyFeeNpr: 9500,
      }),
    );
    expect(class10Low.success).toBe(false);

    const plusTwoLow = tuitionRequestSchema.safeParse(
      baseTuitionPayload({
        students: [
          {
            studentFullName: "Aarav",
            gradeId: "grade-11",
            schoolName: null,
            subjectIds: ["physics", "chemistry"],
            currentProgram: null,
            currentYearOrSemester: null,
          },
        ],
        monthlyFeeNpr: 14000,
      }),
    );
    expect(plusTwoLow.success).toBe(false);

    const plusTwoOk = tuitionRequestSchema.safeParse(
      baseTuitionPayload({
        students: [
          {
            studentFullName: "Aarav",
            gradeId: "grade-11",
            schoolName: null,
            subjectIds: ["physics", "chemistry"],
            currentProgram: null,
            currentYearOrSemester: null,
          },
        ],
        monthlyFeeNpr: 15000,
      }),
    );
    expect(plusTwoOk.success).toBe(true);
  });

  it("enforces the highest student rate minimum for multi-student submissions", () => {
    const students = [
      {
        studentFullName: "Younger Sibling",
        gradeId: "grade-5",
        schoolName: null,
        subjectIds: ["all-subjects"],
        currentProgram: null,
        currentYearOrSemester: null,
      },
      {
        studentFullName: "Older Sibling",
        gradeId: "grade-8",
        schoolName: null,
        subjectIds: ["mathematics"],
        currentProgram: null,
        currentYearOrSemester: null,
      },
    ];

    expect(tuitionRequestSchema.safeParse(baseTuitionPayload({ students, monthlyFeeNpr: 6000 })).success).toBe(false);
    expect(tuitionRequestSchema.safeParse(baseTuitionPayload({ students, monthlyFeeNpr: 8000 })).success).toBe(true);
  });

  it("allows bachelor-level with Negotiable only or custom amount", () => {
    const bachelorStudents = [
      {
        studentFullName: "Bikash",
        gradeId: "bachelor-level",
        schoolName: null,
        subjectIds: ["economics"],
        currentProgram: "BBS",
        currentYearOrSemester: "2nd Year",
      },
    ];

    expect(
      tuitionRequestSchema.safeParse(
        baseTuitionPayload({ students: bachelorStudents, monthlyFeeNpr: null, feeNegotiable: true }),
      ).success,
    ).toBe(true);

    expect(
      tuitionRequestSchema.safeParse(
        baseTuitionPayload({ students: bachelorStudents, monthlyFeeNpr: 12000, feeNegotiable: false }),
      ).success,
    ).toBe(true);

    expect(
      tuitionRequestSchema.safeParse(
        baseTuitionPayload({ students: bachelorStudents, monthlyFeeNpr: null, feeNegotiable: false }),
      ).success,
    ).toBe(false);
  });

  it("requires either free-text scheduleText (>=3 chars) or legacy availability slots", () => {
    const emptySchedule = tuitionRequestSchema.safeParse(baseTuitionPayload({ scheduleText: "", slots: [] }));
    expect(emptySchedule.success).toBe(false);
    if (!emptySchedule.success) {
      expect(emptySchedule.error.issues.some((i) => i.path.includes("scheduleText"))).toBe(true);
    }

    const shortSchedule = tuitionRequestSchema.safeParse(baseTuitionPayload({ scheduleText: "ab", slots: [] }));
    expect(shortSchedule.success).toBe(false);
    if (!shortSchedule.success) {
      expect(shortSchedule.error.issues.some((i) => i.path.includes("scheduleText"))).toBe(true);
    }

    expect(
      tuitionRequestSchema.safeParse(
        baseTuitionPayload({
          scheduleText: null,
          slots: [{ dayOfWeek: "SUN", startTime: "17:00", endTime: "19:00" }],
        }),
      ).success,
    ).toBe(true);
  });
});

describe("schoolVacancySchema salary & schedule validation", () => {
  it("accepts free-text schedule and Negotiable or numeric salary", () => {
    expect(schoolVacancySchema.safeParse(baseSchoolPayload()).success).toBe(true);
    expect(
      schoolVacancySchema.safeParse(baseSchoolPayload({ monthlyFeeNpr: 28000, feeNegotiable: false })).success,
    ).toBe(true);
  });

  it("rejects school vacancy with empty schedule and missing fee+negotiable", () => {
    const emptySchedule = schoolVacancySchema.safeParse(baseSchoolPayload({ scheduleText: "", slots: [] }));
    expect(emptySchedule.success).toBe(false);
    if (!emptySchedule.success) {
      expect(emptySchedule.error.issues.some((i) => i.path.includes("scheduleText"))).toBe(true);
    }

    const missingFee = schoolVacancySchema.safeParse(
      baseSchoolPayload({ monthlyFeeNpr: null, feeNegotiable: false }),
    );
    expect(missingFee.success).toBe(false);
    if (!missingFee.success) {
      expect(missingFee.error.issues.some((i) => i.path.includes("monthlyFeeNpr"))).toBe(true);
    }
  });
});
