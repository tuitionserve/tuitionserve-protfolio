import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  revalidatePathMock,
  runTransactionMock,
  requireRoleMock,
  requireActiveTutorMock,
  assertBranchScopeMock,
  writeAuditEventMock,
  validateWardLocationScopeMock,
  tuitionDocGetMock,
  tuitionDocSetMock,
  tuitionWhereMock,
  applicationWhereMock,
  assignmentWhereMock,
  studentDocGetMock,
  parentDocGetMock,
  parentWhereMock,
  branchDocGetMock,
} = vi.hoisted(() => ({
  revalidatePathMock: vi.fn(),
  runTransactionMock: vi.fn(),
  requireRoleMock: vi.fn(),
  requireActiveTutorMock: vi.fn(),
  assertBranchScopeMock: vi.fn(),
  writeAuditEventMock: vi.fn(),
  validateWardLocationScopeMock: vi.fn(),
  tuitionDocGetMock: vi.fn(),
  tuitionDocSetMock: vi.fn(),
  tuitionWhereMock: vi.fn(),
  applicationWhereMock: vi.fn(),
  assignmentWhereMock: vi.fn(),
  studentDocGetMock: vi.fn(),
  parentDocGetMock: vi.fn(),
  parentWhereMock: vi.fn(),
  branchDocGetMock: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

vi.mock("@/lib/firebase/admin", () => ({
  adminFirestore: {
    runTransaction: runTransactionMock,
  },
}));

vi.mock("@/server/auth/guards", () => ({
  requireRole: requireRoleMock,
  requireActiveTutor: requireActiveTutorMock,
  assertBranchScope: assertBranchScopeMock,
  isTutorInBranchScope: vi.fn((tutorBranchId: string | null, requestBranchId: string | null) =>
    !tutorBranchId || tutorBranchId === requestBranchId,
  ),
}));

vi.mock("@/server/domain/audit", () => ({
  writeAuditEvent: writeAuditEventMock,
}));

vi.mock("@/server/domain/ids", () => ({
  generateSequentialUid: vi.fn(async () => "TS-TU-999999"),
}));

vi.mock("@/server/domain/notifications", () => ({
  createNotification: vi.fn(),
  notifyAdminsForBranch: vi.fn(),
}));

vi.mock("@/server/domain/branch-routing", () => ({
  resolveBranchIdForLocation: vi.fn(),
  validateWardLocationScope: validateWardLocationScopeMock,
}));

vi.mock("@/server/queries/location-hierarchy", () => ({
  getLocationAncestry: vi.fn(async () => []),
}));

vi.mock("@/server/domain/rate-limit", () => ({
  checkPublicRateLimit: vi.fn(async () => ({ allowed: true })),
  isHoneypotTriggered: vi.fn(() => false),
}));

vi.mock("@/server/domain/collections", () => ({
  fetchDocsByIds: vi.fn(async () => new Map()),
  tuitionRequestsCollection: () => ({
    doc: (id?: string) => ({
      __kind: "tuitionDoc",
      id: id ?? "tuition-new",
      get: () => tuitionDocGetMock(id),
      set: tuitionDocSetMock,
    }),
    where: tuitionWhereMock,
  }),
  tutorApplicationsCollection: () => ({
    where: applicationWhereMock,
  }),
  tuitionAssignmentsCollection: () => ({
    where: assignmentWhereMock,
  }),
  studentsCollection: () => ({
    doc: (id?: string) => ({
      id: id ?? "student-new",
      get: () => studentDocGetMock(id),
      set: vi.fn(),
    }),
  }),
  parentsCollection: () => ({
    where: parentWhereMock,
    doc: (id?: string) => ({
      id: id ?? "parent-new",
      get: () => parentDocGetMock(id),
      set: vi.fn(),
      update: vi.fn(),
    }),
  }),
  branchesCollection: () => ({
    doc: (id: string) => ({
      get: () => branchDocGetMock(id),
    }),
  }),
  geographicLocationsCollection: () => ({
    doc: () => ({
      get: vi.fn(async () => ({ exists: false, data: () => undefined })),
    }),
  }),
}));

import { getOpportunityForTutor } from "@/server/queries/opportunities";
import { getPublicVacancyBySlugOrId } from "@/server/queries/public-vacancies";
import { createTuitionRequestFromParsedData, submitTuitionRequest } from "@/server/actions/parent-request";
import { cancelTuition, reopenTuition } from "@/server/actions/withdrawal";

function buildBaseTuition(overrides: Record<string, unknown> = {}) {
  return {
    id: "tuition-1",
    tuitionUid: "TS-TU-000042",
    slug: "mathematics-grade-10-baneshwor-ts-tu-000042",
    postingType: "HOME",
    parentId: "parent-1",
    studentId: "student-1",
    studentIds: ["student-1"],
    gradeId: "grade-10",
    gradeIds: ["grade-10"],
    subjectIds: ["mathematics"],
    tutorGenderPreference: "ANY",
    locationId: "ward-10",
    localGovernmentId: "lg-ktm",
    districtId: "district-ktm",
    branchId: "branch-ktm",
    tutorVisibleLocality: "New Baneshwor",
    exactAddress: "House 42, Hidden Street, New Baneshwor",
    availability: [{ dayOfWeek: "SUN", startTime: "17:00", endTime: "19:00" }],
    status: "ASSIGNED",
    assignedApplicationId: "app-active",
    notes: null,
    createdAt: { toDate: () => new Date("2026-12-01T00:00:00Z") },
    updatedAt: null,
    ...overrides,
  };
}

describe("tuition workflow privacy, routing, and state integrity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    branchDocGetMock.mockResolvedValue({
      exists: true,
      data: () => ({ id: "branch-ktm", name: "Kathmandu Branch" }),
    });
    studentDocGetMock.mockResolvedValue({
      exists: true,
      data: () => ({
        id: "student-1",
        fullName: "Aarav Adhikari",
        gradeId: "grade-10",
        schoolName: "St. Xavier School",
        currentProgram: null,
        currentYearOrSemester: null,
      }),
    });
    parentDocGetMock.mockResolvedValue({
      exists: true,
      data: () => ({
        id: "parent-1",
        fullName: "Sita Adhikari",
        phone: "9800000001",
        email: "sita@example.com",
      }),
    });
  });

  describe("getOpportunityForTutor location-privacy enforcement", () => {
    it("releases private parent/student contact and exact address only to the actively assigned tutor", async () => {
      tuitionDocGetMock.mockResolvedValue({
        exists: true,
        data: () => buildBaseTuition({ status: "ASSIGNED", assignedApplicationId: "app-active" }),
      });
      applicationWhereMock.mockReturnValue({
        where: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue({
            docs: [{ id: "app-active", data: () => ({ id: "app-active", status: "SELECTED" }) }],
          }),
        }),
      });
      assignmentWhereMock.mockReturnValue({
        limit: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue({
            empty: false,
            docs: [
              {
                id: "asg-1",
                data: () => ({
                  id: "asg-1",
                  applicationId: "app-active",
                  tuitionId: "tuition-1",
                  tutorId: "tutor-1",
                  status: "ACTIVE",
                }),
              },
            ],
          }),
        }),
      });

      const view = await getOpportunityForTutor("tuition-1", "tutor-1", "branch-ktm");
      expect(view).not.toBeNull();
      expect(view?.exactAddress).toBe("House 42, Hidden Street, New Baneshwor");
      expect(view?.parentName).toBe("Sita Adhikari");
      expect(view?.parentPhone).toBe("9800000001");
      expect(view?.students).toHaveLength(1);
      expect(view?.students?.[0]?.fullName).toBe("Aarav Adhikari");
    });

    it("redacts private contact and exact address from a withdrawn Round-1 tutor with a RELEASED assignment (before reopen)", async () => {
      tuitionDocGetMock.mockResolvedValue({
        exists: true,
        data: () => buildBaseTuition({ status: "ASSIGNED", assignedApplicationId: "app-round1" }),
      });
      applicationWhereMock.mockReturnValue({
        where: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue({
            docs: [{ id: "app-round1", data: () => ({ id: "app-round1", status: "SELECTED" }) }],
          }),
        }),
      });
      assignmentWhereMock.mockReturnValue({
        limit: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue({
            empty: false,
            docs: [
              {
                id: "asg-round1",
                data: () => ({
                  id: "asg-round1",
                  applicationId: "app-round1",
                  tuitionId: "tuition-1",
                  tutorId: "tutor-round1",
                  status: "RELEASED",
                }),
              },
            ],
          }),
        }),
      });

      const view = await getOpportunityForTutor("tuition-1", "tutor-round1", "branch-ktm");
      expect(view).not.toBeNull();
      expect(view?.exactAddress).toBeNull();
      expect(view?.parentName).toBeNull();
      expect(view?.parentPhone).toBeNull();
      expect(view?.parentEmail).toBeNull();
      expect(view?.studentName).toBeNull();
      expect(view?.schoolName).toBeNull();
      expect(view?.students).toBeUndefined();
      expect(parentDocGetMock).not.toHaveBeenCalled();
    });

    it("continues redacting private details for Round-1 withdrawn tutor after a Round-2 tutor is assigned", async () => {
      tuitionDocGetMock.mockResolvedValue({
        exists: true,
        data: () => buildBaseTuition({ status: "ASSIGNED", assignedApplicationId: "app-round2" }),
      });
      applicationWhereMock.mockReturnValue({
        where: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue({
            docs: [{ id: "app-round1", data: () => ({ id: "app-round1", status: "SELECTED" }) }],
          }),
        }),
      });

      const view = await getOpportunityForTutor("tuition-1", "tutor-round1", "branch-ktm");
      expect(view).not.toBeNull();
      expect(view?.exactAddress).toBeNull();
      expect(view?.parentPhone).toBeNull();
      expect(view?.students).toBeUndefined();
      expect(assignmentWhereMock).not.toHaveBeenCalled();
    });
  });

  describe("getPublicVacancyBySlugOrId trailing-UID fallback", () => {
    it("resolves human-readable slugs with trailing TS-TU or legacy TS-REQ UIDs", async () => {
      const openDocData = buildBaseTuition({ status: "OPEN", tuitionUid: "TS-TU-000042" });

      tuitionWhereMock.mockImplementation((field: string, _op: string, value: string) => ({
        limit: vi.fn().mockReturnValue({
          get: vi.fn().mockImplementation(async () => {
            if (field === "tuitionUid" && value === "TS-TU-000042") {
              return { empty: false, docs: [{ id: "tuition-1", data: () => openDocData }] };
            }
            return { empty: true, docs: [] };
          }),
        }),
      }));
      tuitionDocGetMock.mockResolvedValue({ exists: false, data: () => undefined });

      const vacancy = await getPublicVacancyBySlugOrId("home-tuition-grade-10-baneshwor-ts-tu-000042");
      expect(vacancy).not.toBeNull();
      expect(vacancy?.tuitionUid).toBe("TS-TU-000042");
      expect(vacancy?.tutorVisibleLocality).toBe("New Baneshwor");
      expect(vacancy && "exactAddress" in vacancy).toBe(false);
    });
  });

  describe("createTuitionRequestFromParsedData orphan prevention", () => {
    it("aborts before writing Parent or Student docs when validateWardLocationScope fails", async () => {
      validateWardLocationScopeMock.mockResolvedValueOnce({
        ok: false,
        error: "Select your full location down to ward.",
        fieldErrors: { locationId: "Select your full location down to ward." },
      });

      const res = await createTuitionRequestFromParsedData(
        {
          parentFullName: "Hari Thapa",
          parentPhone: "9811111111",
          parentEmail: "",
          students: [
            {
              studentFullName: "Bikash Thapa",
              gradeId: "grade-9",
              schoolName: null,
              subjectIds: ["mathematics"],
              currentProgram: null,
              currentYearOrSemester: null,
            },
          ],
          tutorGenderPreference: "ANY",
          locationId: "district-not-ward",
          tutorVisibleLocality: "Koteshwor",
          exactAddress: "Near Chowk",
          slots: [{ dayOfWeek: "SUN", startTime: "17:00", endTime: "18:00" }],
          notes: null,
        },
        { userId: null, role: "SYSTEM" },
      );

      expect(res.ok).toBe(false);
      expect(parentWhereMock).not.toHaveBeenCalled();
    });
  });

  describe("reopenTuition & cancelTuition in-transaction RELEASED verification", () => {
    it("blocks reopenTuition in-transaction when latest assignment is still ACTIVE", async () => {
      requireRoleMock.mockResolvedValue({ uid: "admin-1", role: "SUPER_ADMIN", branchId: null });
      tuitionDocGetMock.mockResolvedValue({
        exists: true,
        data: () => buildBaseTuition({ status: "ASSIGNED" }),
      });

      const txUpdateMock = vi.fn();
      const latestQueryObj = { __kind: "latestAssignmentQuery" };
      assignmentWhereMock.mockReturnValue({
        orderBy: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue(latestQueryObj),
        }),
      });
      runTransactionMock.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({
          get: vi.fn(async (target: { __kind?: string }) => {
            if (target.__kind === "latestAssignmentQuery") {
              return {
                docs: [{ id: "asg-1", data: () => ({ id: "asg-1", status: "ACTIVE" }) }],
              };
            }
            return {
              exists: true,
              data: () => buildBaseTuition({ status: "ASSIGNED" }),
            };
          }),
          update: txUpdateMock,
        }),
      );

      const res = await reopenTuition("tuition-1");
      expect(res).toEqual({
        ok: false,
        error: "This tuition has no released assignment to reopen from.",
      });
      expect(txUpdateMock).not.toHaveBeenCalled();
      expect(revalidatePathMock).not.toHaveBeenCalled();
    });

    it("transitions RELEASED -> CANCELLED inside transaction and revalidates affected paths", async () => {
      requireRoleMock.mockResolvedValue({ uid: "admin-1", role: "SUPER_ADMIN", branchId: null });
      tuitionDocGetMock.mockResolvedValue({
        exists: true,
        data: () => buildBaseTuition({ status: "ASSIGNED" }),
      });

      const txUpdateMock = vi.fn();
      const latestQueryObj = { __kind: "latestAssignmentQuery" };
      assignmentWhereMock.mockReturnValue({
        orderBy: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue(latestQueryObj),
        }),
      });
      runTransactionMock.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({
          get: vi.fn(async (target: { __kind?: string }) => {
            if (target.__kind === "latestAssignmentQuery") {
              return {
                docs: [{ id: "asg-1", data: () => ({ id: "asg-1", status: "RELEASED" }) }],
              };
            }
            return {
              exists: true,
              data: () => buildBaseTuition({ status: "ASSIGNED" }),
            };
          }),
          update: txUpdateMock,
        }),
      );

      const res = await cancelTuition("tuition-1", "Family relocated.");
      expect(res).toEqual({ ok: true });
      expect(txUpdateMock).toHaveBeenCalledTimes(1);
      expect(writeAuditEventMock).toHaveBeenCalledWith(
        expect.objectContaining({ action: "TUITION_CANCELLED", targetId: "tuition-1" }),
      );
      expect(revalidatePathMock).toHaveBeenCalledWith("/admin/tuition-requests/cancelled");
      expect(revalidatePathMock).toHaveBeenCalledWith("/admin/tuition-requests/assigned");
      expect(revalidatePathMock).toHaveBeenCalledWith("/tutor/applications");
    });
  });

  describe("submitTuitionRequest fee/schedule parsing and public/tutor projections", () => {
    it("persists parsed comma-formatted monthlyFeeNpr, feeNegotiable, and scheduleText and rejects malformed fees", async () => {
      validateWardLocationScopeMock.mockResolvedValue({ ok: true, branchId: "branch-ktm" });

      const badForm = new FormData();
      badForm.set("parentFullName", "Hari Thapa");
      badForm.set("parentPhone", "9811111111");
      badForm.set(
        "studentsJson",
        JSON.stringify([
          {
            studentFullName: "Bikash",
            gradeId: "grade-8",
            schoolName: null,
            subjectIds: ["mathematics"],
            currentProgram: null,
            currentYearOrSemester: null,
          },
        ]),
      );
      badForm.set("tutorGenderPreference", "ANY");
      badForm.set("locationId", "ward-10");
      badForm.set("tutorVisibleLocality", "New Baneshwor");
      badForm.set("exactAddress", "Near Chowk");
      badForm.set("monthlyFeeNpr", "12abc");
      badForm.set("feeNegotiable", "false");
      badForm.set("scheduleText", "Sun–Fri, 5:00 PM – 7:00 PM");

      const badRes = await submitTuitionRequest(badForm);
      expect(badRes.ok).toBe(false);
      if (!badRes.ok) {
        expect(badRes.fieldErrors?.monthlyFeeNpr).toBeDefined();
      }
      expect(tuitionDocSetMock).not.toHaveBeenCalled();

      const goodForm = new FormData();
      goodForm.set("parentFullName", "Hari Thapa");
      goodForm.set("parentPhone", "9811111111");
      goodForm.set(
        "studentsJson",
        JSON.stringify([
          {
            studentFullName: "Bikash",
            gradeId: "grade-8",
            schoolName: null,
            subjectIds: ["mathematics"],
            currentProgram: null,
            currentYearOrSemester: null,
          },
        ]),
      );
      goodForm.set("tutorGenderPreference", "ANY");
      goodForm.set("locationId", "ward-10");
      goodForm.set("tutorVisibleLocality", "New Baneshwor");
      goodForm.set("exactAddress", "Near Chowk");
      goodForm.set("monthlyFeeNpr", "10,000");
      goodForm.set("feeNegotiable", "true");
      goodForm.set("scheduleText", "Sun–Fri, 5:00 PM – 7:00 PM");

      const goodRes = await submitTuitionRequest(goodForm);
      expect(goodRes.ok).toBe(true);
      expect(tuitionDocSetMock).toHaveBeenCalledWith(
        expect.objectContaining({
          monthlyFeeNpr: 10000,
          feeNegotiable: true,
          scheduleText: "Sun–Fri, 5:00 PM – 7:00 PM",
          availability: [],
        }),
      );
    });

    it("includes monthlyFeeNpr, feeNegotiable, and scheduleText on public and tutor projections without leaking exactAddress", async () => {
      const openDoc = buildBaseTuition({
        status: "OPEN",
        monthlyFeeNpr: 9500,
        feeNegotiable: true,
        scheduleText: "Morning 7 AM - 8:30 AM",
        availability: [],
      });

      tuitionWhereMock.mockImplementation(() => ({
        limit: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue({ empty: false, docs: [{ id: "tuition-1", data: () => openDoc }] }),
        }),
      }));
      tuitionDocGetMock.mockResolvedValue({ exists: true, data: () => openDoc });

      const publicView = await getPublicVacancyBySlugOrId("mathematics-grade-10-baneshwor-ts-tu-000042");
      expect(publicView?.monthlyFeeNpr).toBe(9500);
      expect(publicView?.feeNegotiable).toBe(true);
      expect(publicView?.scheduleText).toBe("Morning 7 AM - 8:30 AM");
      expect(publicView && "exactAddress" in publicView).toBe(false);

      const tutorView = await getOpportunityForTutor("tuition-1", "tutor-1", "branch-ktm");
      expect(tutorView?.monthlyFeeNpr).toBe(9500);
      expect(tutorView?.feeNegotiable).toBe(true);
      expect(tutorView?.scheduleText).toBe("Morning 7 AM - 8:30 AM");
      expect(tutorView?.exactAddress).toBeNull();
    });
  });
});
