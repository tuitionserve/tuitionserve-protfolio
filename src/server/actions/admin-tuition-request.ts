"use server";

import { requireRole } from "@/server/auth/guards";
import { validateWardLocationScope } from "@/server/domain/branch-routing";
import { tuitionRequestSchema } from "@/server/domain/parent-request-schema";
import { createTuitionRequestFromParsedData, type ActionResult } from "@/server/actions/parent-request";
import { fieldErrorsFrom, parsePostingScheduleAndFee } from "@/server/actions/action-utils";

export type { ActionResult };

/**
 * Admin/Super Admin direct tuition posting — skips the parent-verification
 * NEW queue and publishes directly to OPEN so it appears immediately on
 * Open Tuitions, Tutor Opportunities, and the Public Vacancies board.
 */
export async function submitTuitionRequestAsAdmin(formData: FormData): Promise<ActionResult> {
  const session = await requireRole(["SUPER_ADMIN", "BRANCH_ADMIN"]);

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

  const locationCheck = await validateWardLocationScope(
    parsed.data.locationId,
    session.role === "BRANCH_ADMIN" ? { role: "BRANCH_ADMIN", branchId: session.branchId } : undefined,
  );
  if (!locationCheck.ok) {
    return locationCheck;
  }

  return createTuitionRequestFromParsedData(
    parsed.data,
    {
      userId: session.uid,
      role: session.role as "SUPER_ADMIN" | "BRANCH_ADMIN",
      branchId: session.branchId,
    },
    { initialStatus: "OPEN", reviewedBy: session.uid },
  );
}
