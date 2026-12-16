"use server";

import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import {
  parentsCollection,
  studentsCollection,
  tuitionRequestsCollection,
} from "@/server/domain/collections";
import { generateSequentialUid } from "@/server/domain/ids";
import { buildTuitionSlug } from "@/server/domain/slug";
import { validateWardLocationScope } from "@/server/domain/branch-routing";
import { notifyAdminsForBranch } from "@/server/domain/notifications";
import { writeAuditEvent } from "@/server/domain/audit";
import { tuitionRequestSchema } from "@/server/domain/parent-request-schema";
import { getLocationAncestry } from "@/server/queries/location-hierarchy";
import { fieldErrorsFrom, parsePostingScheduleAndFee } from "@/server/actions/action-utils";
import { checkPublicRateLimit, isHoneypotTriggered } from "@/server/domain/rate-limit";
import type { AvailabilitySlot, TuitionPostingType, TutorGenderPreference } from "@/server/domain/types";

export type ActionResult =
  | { ok: true; tuitionUids: string[]; primarySlug?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

type Actor = {
  userId: string | null;
  role: "SYSTEM" | "SUPER_ADMIN" | "BRANCH_ADMIN";
  branchId?: string | null;
};

/**
 * Finds-or-creates the contact record behind a posting, by phone (the
 * one stable identifying field for an account-less contact) — reused
 * for both a parent (home tuition) and a school's designated contact
 * person (school vacancy); the Parent collection just means "primary
 * contact for this request," not literally a parent.
 */
async function findOrCreateContact(
  fullName: string,
  phone: string,
  email: string | null,
  now: FirebaseFirestore.FieldValue,
  options?: { allowReuseByPhone?: boolean },
): Promise<string> {
  if (options?.allowReuseByPhone) {
    const existingSnap = await parentsCollection().where("phone", "==", phone).limit(1).get();
    if (!existingSnap.empty) {
      const parentId = existingSnap.docs[0]!.id;
      await parentsCollection().doc(parentId).update({ fullName, email, updatedAt: now });
      return parentId;
    }
  }
  const parentRef = parentsCollection().doc();
  const parentUid = await generateSequentialUid("parent");
  await parentRef.set({
    id: parentRef.id,
    parentUid,
    fullName,
    phone,
    email,
    createdAt: now,
    updatedAt: now,
  });
  return parentRef.id;
}

interface PostingRecordInput {
  postingType: TuitionPostingType;
  parentId: string;
  studentIds: string[]; // array of child IDs (empty for SCHOOL postings)
  institutionName: string | null;
  subjectIds: string[];
  gradeId: string;
  gradeIds?: string[];
  exactAddress: string;
  locationId: string;
  tutorVisibleLocality: string;
  tutorGenderPreference: TutorGenderPreference;
  slots: AvailabilitySlot[];
  scheduleText?: string | null;
  monthlyFeeNpr?: number | null;
  feeNegotiable?: boolean;
  notes: string | null;
  notifyTitle: string;
  notifyBody: string;
  actor: Actor;
  /** Public parent submissions start as NEW (awaiting verification); admin postings go straight to OPEN. */
  initialStatus?: "NEW" | "OPEN";
  reviewedBy?: string | null;
}

export type PostingRecordResult =
  | { ok: true; tuitionUid: string; slug: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Writes one TuitionRequest doc + audit event + admin notification — shared by both posting types below. */
async function createPostingRecord(input: PostingRecordInput): Promise<PostingRecordResult> {
  const locationCheck = await validateWardLocationScope(
    input.locationId,
    input.actor.role === "BRANCH_ADMIN"
      ? { role: "BRANCH_ADMIN", branchId: input.actor.branchId ?? null }
      : undefined,
  );
  if (!locationCheck.ok) {
    return locationCheck;
  }

  const now = FieldValue.serverTimestamp();
  const branchId = locationCheck.branchId;

  // Denormalize district/local-government ancestors so the opportunity
  // browser can filter "Janakpur-wide" without an ancestry walk per
  // candidate tuition (see TuitionRequest doc comment in types.ts).
  const ancestry = await getLocationAncestry(input.locationId); // [ward, localGovernment, district, province]
  const localGovernmentId = ancestry.find((l) => l.level === "LOCAL_GOVERNMENT")?.id ?? null;
  const districtId = ancestry.find((l) => l.level === "DISTRICT")?.id ?? null;

  const tuitionUid = await generateSequentialUid("tuition");
  const slug = buildTuitionSlug({
    postingType: input.postingType,
    gradeId: input.gradeId,
    gradeIds: input.gradeIds,
    subjectIds: input.subjectIds,
    institutionName: input.institutionName,
    tutorVisibleLocality: input.tutorVisibleLocality,
    tuitionUid,
  });
  const initialStatus = input.initialStatus ?? "NEW";
  const isDirectOpen = initialStatus === "OPEN";
  const requestRef = tuitionRequestsCollection().doc();
  await requestRef.set({
    id: requestRef.id,
    tuitionUid,
    slug,
    branchId,
    postingType: input.postingType,
    parentId: input.parentId,
    studentIds: input.studentIds,
    institutionName: input.institutionName,
    status: initialStatus,
    subjectIds: input.subjectIds,
    gradeId: input.gradeId,
    gradeIds: input.gradeIds ?? [input.gradeId],
    exactAddress: input.exactAddress,
    locationId: input.locationId,
    districtId,
    localGovernmentId,
    tutorVisibleLocality: input.tutorVisibleLocality,
    tutorGenderPreference: input.tutorGenderPreference,
    availability: input.slots,
    scheduleText: input.scheduleText ?? null,
    monthlyFeeNpr: input.monthlyFeeNpr ?? null,
    feeNegotiable: Boolean(input.feeNegotiable),
    notes: input.notes,
    rejectionReason: null,
    confirmedAt: isDirectOpen ? now : null,
    rejectedAt: null,
    reviewedBy: isDirectOpen ? (input.reviewedBy ?? input.actor.userId ?? null) : null,
    assignedApplicationId: null,
    createdAt: now,
    updatedAt: now,
  } as never);

  await writeAuditEvent({
    action: isDirectOpen ? "TUITION_POSTED_OPEN" : "TUITION_REQUEST_SUBMITTED",
    actorUserId: input.actor.userId,
    actorRole: input.actor.role,
    targetType: "TuitionRequest",
    targetId: requestRef.id,
    metadata: { tuitionUid, slug, branchId, postingType: input.postingType, status: initialStatus },
  });

  if (isDirectOpen) {
    revalidatePath("/vacancies");
    revalidatePath(`/vacancies/${slug}`);
    revalidatePath("/tutor/opportunities");
    revalidatePath("/admin/tuition-requests/open");
  } else {
    await notifyAdminsForBranch(branchId, {
      type: "NEW_TUITION_REQUEST",
      title: input.notifyTitle,
      body: input.notifyBody,
      relatedEntityType: "TuitionRequest",
      relatedEntityId: requestRef.id,
    });
    revalidatePath("/admin/tuition-requests/new");
  }

  return { ok: true, tuitionUid, slug };
}

/**
 * Shared by the public submission below and the admin-initiated
 * "post a tuition manually" action — same record shape, with admins
 * able to publish straight to OPEN while parent submissions enter NEW.
 *
 * One submission can cover one or more children (the form's "Add Student"
 * button). All students in the form belong to this single tuition request,
 * ensuring one tutor is assigned to teach them together under a single
 * agreed tuition arrangement.
 */
export async function createTuitionRequestFromParsedData(
  data: import("zod").infer<typeof tuitionRequestSchema>,
  actor: Actor,
  options?: { initialStatus?: "NEW" | "OPEN"; reviewedBy?: string | null },
): Promise<ActionResult> {
  // Validate the ward and branch scope BEFORE creating Parent/Student docs so
  // an invalid locationId cannot leave orphaned contact records behind.
  const locationCheck = await validateWardLocationScope(
    data.locationId,
    actor.role === "BRANCH_ADMIN"
      ? { role: "BRANCH_ADMIN", branchId: actor.branchId ?? null }
      : undefined,
  );
  if (!locationCheck.ok) {
    return locationCheck;
  }

  const now = FieldValue.serverTimestamp();
  // Never reuse/mutate an existing Parent record on unauthenticated public submissions.
  const allowReuseByPhone = actor.role === "SUPER_ADMIN" || actor.role === "BRANCH_ADMIN";
  const parentId = await findOrCreateContact(data.parentFullName, data.parentPhone, data.parentEmail || null, now, {
    allowReuseByPhone,
  });

  const studentIds: string[] = [];
  const studentNames: string[] = [];
  const allSubjectIds: string[] = [];
  const allGradeIds: string[] = [];

  for (const student of data.students) {
    const studentRef = studentsCollection().doc();
    await studentRef.set({
      id: studentRef.id,
      parentId,
      fullName: student.studentFullName,
      gradeId: student.gradeId,
      schoolName: student.schoolName || null,
      currentProgram: student.currentProgram || null,
      currentYearOrSemester: student.currentYearOrSemester || null,
      createdAt: now,
    });
    studentIds.push(studentRef.id);
    studentNames.push(student.studentFullName);
    if (!allGradeIds.includes(student.gradeId)) {
      allGradeIds.push(student.gradeId);
    }
    for (const sid of student.subjectIds) {
      if (!allSubjectIds.includes(sid)) {
        allSubjectIds.push(sid);
      }
    }
  }

  const primaryGradeId = data.students[0]?.gradeId ?? "";
  const studentsSummary = studentNames.join(", ");
  const subjectsSummary = allSubjectIds.join(", ");

  const result = await createPostingRecord({
    postingType: "HOME_TUITION",
    parentId,
    studentIds,
    institutionName: null,
    subjectIds: allSubjectIds,
    gradeId: primaryGradeId,
    gradeIds: allGradeIds,
    exactAddress: data.exactAddress,
    locationId: data.locationId,
    tutorVisibleLocality: data.tutorVisibleLocality,
    tutorGenderPreference: data.tutorGenderPreference,
    slots: data.slots,
    scheduleText: data.scheduleText ?? null,
    monthlyFeeNpr: data.monthlyFeeNpr ?? null,
    feeNegotiable: Boolean(data.feeNegotiable),
    notes: data.notes || null,
    notifyTitle: "New tuition request",
    notifyBody: `${studentsSummary}'s ${subjectsSummary} request in ${data.tutorVisibleLocality} is awaiting review.`,
    actor,
    initialStatus: options?.initialStatus,
    reviewedBy: options?.reviewedBy,
  });

  if (!result.ok) return result;
  return { ok: true, tuitionUids: [result.tuitionUid], primarySlug: result.slug };
}

/**
 * Public submission — no authentication, parents never have accounts
 * (PRD: public form only).
 */
export async function submitTuitionRequest(formData: FormData): Promise<ActionResult> {
  if (isHoneypotTriggered(formData)) {
    return { ok: false, error: "Unable to submit right now. Please try again." };
  }
  const { allowed } = await checkPublicRateLimit("tuition-request", 6, 10 * 60 * 1000);
  if (!allowed) {
    return { ok: false, error: "Too many submissions from your network. Please wait a few minutes and try again." };
  }

  const common = parsePostingScheduleAndFee(formData);
  if (!common.ok) return common;

  let students: unknown;
  try {
    students = JSON.parse(String(formData.get("studentsJson") ?? "[]"));
  } catch {
    return { ok: false, error: "Invalid form data." };
  }

  const parsed = tuitionRequestSchema.safeParse({
    parentFullName: formData.get("parentFullName"),
    parentPhone: formData.get("parentPhone"),
    parentEmail: formData.get("parentEmail") || null,
    students,
    tutorGenderPreference: formData.get("tutorGenderPreference"),
    locationId: formData.get("locationId"),
    tutorVisibleLocality: formData.get("tutorVisibleLocality"),
    exactAddress: formData.get("exactAddress"),
    monthlyFeeNpr: common.monthlyFeeNpr,
    feeNegotiable: common.feeNegotiable,
    scheduleText: common.scheduleText,
    slots: common.slots,
    notes: formData.get("notes") || null,
  });

  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  return createTuitionRequestFromParsedData(parsed.data, { userId: null, role: "SYSTEM" });
}

export { createPostingRecord, findOrCreateContact };
