"use server";

import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireRole } from "@/server/auth/guards";
import { branchesCollection } from "@/server/domain/collections";
import { findOverlappingBranchCoverage } from "@/server/domain/branch-routing";
import { writeAuditEvent } from "@/server/domain/audit";
import { setBranchStatusSchema, updateBranchCoverageSchema } from "@/server/domain/branch-schema";
import type { BranchCoverage } from "@/server/domain/types";

export type ActionResult = { ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function updateBranchCoverage(formData: FormData): Promise<ActionResult> {
  const session = await requireRole(["SUPER_ADMIN"]);

  let coverageData: unknown = [];
  const rawCoverage = formData.get("coverage");
  if (typeof rawCoverage === "string" && rawCoverage.trim()) {
    try {
      coverageData = JSON.parse(rawCoverage);
    } catch {
      return { ok: false, error: "Invalid coverage data format." };
    }
  }

  const parsed = updateBranchCoverageSchema.safeParse({
    branchId: formData.get("branchId"),
    name: formData.get("name"),
    city: formData.get("city"),
    coverage: coverageData,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const { branchId, name, city, coverage } = parsed.data;

  const branchRef = branchesCollection().doc(branchId);
  const branchSnap = await branchRef.get();
  if (!branchSnap.exists) {
    return { ok: false, error: "Branch not found." };
  }

  const typedCoverage = coverage as BranchCoverage[];
  const overlap = await findOverlappingBranchCoverage(typedCoverage, branchId);
  if (overlap) {
    return {
      ok: false,
      error: `Coverage for ${overlap.districtName} overlaps with active branch "${overlap.branchName}".`,
    };
  }
  const coverageDistrictIds = Array.from(new Set(typedCoverage.map((c) => c.districtId)));
  const coverageLocalGovernmentIds = Array.from(
    new Set(typedCoverage.flatMap((c) => c.localGovernmentIds ?? [])),
  );

  const now = FieldValue.serverTimestamp();
  await branchRef.update({
    name,
    city,
    coverage: typedCoverage,
    coverageDistrictIds,
    coverageLocalGovernmentIds,
    updatedAt: now,
  });

  await writeAuditEvent({
    action: "BRANCH_COVERAGE_UPDATED",
    actorUserId: session.uid,
    actorRole: session.role,
    targetType: "Branch",
    targetId: branchId,
    metadata: {
      name,
      city,
      districtCount: coverageDistrictIds.length,
      specificMunicipalitiesCount: coverageLocalGovernmentIds.length,
    },
  });

  revalidatePath("/admin/branches");
  revalidatePath(`/admin/branches/${branchId}`);

  return { ok: true };
}

export async function setBranchStatus(branchId: string, status: "ACTIVE" | "INACTIVE"): Promise<ActionResult> {
  const session = await requireRole(["SUPER_ADMIN"]);

  const parsedInput = setBranchStatusSchema.safeParse({ branchId, status });
  if (!parsedInput.success) {
    return { ok: false, error: "Invalid branch status request." };
  }
  const validBranchId = parsedInput.data.branchId;
  const validStatus = parsedInput.data.status;

  const branchRef = branchesCollection().doc(validBranchId);
  const branchSnap = await branchRef.get();
  if (!branchSnap.exists) {
    return { ok: false, error: "Branch not found." };
  }

  await branchRef.update({
    status: validStatus,
    updatedAt: FieldValue.serverTimestamp(),
  });

  await writeAuditEvent({
    action: validStatus === "ACTIVE" ? "BRANCH_ACTIVATED" : "BRANCH_DEACTIVATED",
    actorUserId: session.uid,
    actorRole: session.role,
    targetType: "Branch",
    targetId: validBranchId,
    metadata: { status: validStatus },
  });

  revalidatePath("/admin/branches");
  revalidatePath(`/admin/branches/${validBranchId}`);

  return { ok: true };
}
