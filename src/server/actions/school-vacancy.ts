"use server";

import { FieldValue } from "firebase-admin/firestore";
import { requireRole } from "@/server/auth/guards";
import { validateWardLocationScope } from "@/server/domain/branch-routing";
import { schoolVacancySchema } from "@/server/domain/school-vacancy-schema";
import { fieldErrorsFrom, parsePostingScheduleAndFee } from "@/server/actions/action-utils";
import { createPostingRecord, findOrCreateContact, type PostingRecordResult } from "@/server/actions/parent-request";

export type ActionResult = PostingRecordResult;

/**
 * Admin-only: posts a school vacancy after talking to the school
 * directly — the later step after a School Contact enquiry (see
 * school-contact.ts), once there's an actual position to staff. Uses
 * the exact same TuitionRequest pipeline as a home tuition (NEW ->
 * OPEN -> tutors apply -> admin assigns), tagged postingType: "SCHOOL"
 * so tutors see it in the same Available Tuitions list with a
 * different badge instead of a second, parallel list to maintain.
 */
export async function submitSchoolVacancyAsAdmin(formData: FormData): Promise<ActionResult> {
  const session = await requireRole(["SUPER_ADMIN", "BRANCH_ADMIN"]);

  const common = parsePostingScheduleAndFee(formData);
  if (!common.ok) return common;

  const parsed = schoolVacancySchema.safeParse({
    institutionName: formData.get("institutionName"),
    contactPersonName: formData.get("contactPersonName"),
    contactPhone: formData.get("contactPhone"),
    contactEmail: formData.get("contactEmail") || null,
    subjectId: formData.get("subjectId"),
    gradeId: formData.get("gradeId"),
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
  const data = parsed.data;

  // Validate ward + branch scope before creating or updating the contact record.
  const locationCheck = await validateWardLocationScope(
    data.locationId,
    session.role === "BRANCH_ADMIN" ? { role: "BRANCH_ADMIN", branchId: session.branchId } : undefined,
  );
  if (!locationCheck.ok) {
    return locationCheck;
  }

  const now = FieldValue.serverTimestamp();
  const parentId = await findOrCreateContact(data.contactPersonName, data.contactPhone, data.contactEmail || null, now, {
    allowReuseByPhone: true,
  });

  return createPostingRecord({
    postingType: "SCHOOL",
    parentId,
    studentIds: [],
    institutionName: data.institutionName,
    subjectIds: [data.subjectId],
    gradeId: data.gradeId,
    gradeIds: [data.gradeId],
    exactAddress: data.exactAddress,
    locationId: data.locationId,
    tutorVisibleLocality: data.tutorVisibleLocality,
    // Gender preference isn't part of the school-vacancy intake form —
    // schools don't typically express one the way a parent might.
    tutorGenderPreference: "ANY",
    slots: data.slots,
    scheduleText: data.scheduleText ?? null,
    monthlyFeeNpr: data.monthlyFeeNpr ?? null,
    feeNegotiable: Boolean(data.feeNegotiable),
    notes: data.notes || null,
    notifyTitle: "New school vacancy published",
    notifyBody: `${data.institutionName}'s ${data.subjectId} vacancy in ${data.tutorVisibleLocality} is now open for applications.`,
    actor: {
      userId: session.uid,
      role: session.role as "SUPER_ADMIN" | "BRANCH_ADMIN",
      branchId: session.branchId,
    },
    initialStatus: "OPEN",
    reviewedBy: session.uid,
  });
}
