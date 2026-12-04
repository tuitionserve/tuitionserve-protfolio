import { z } from "zod";

export const branchCoverageItemSchema = z.object({
  districtId: z.string().trim().min(1, "District ID is required.").max(120),
  districtName: z.string().trim().max(120).optional(),
  localGovernmentIds: z.array(z.string().trim().min(1).max(120)).max(200).optional(),
});

export const branchCoverageArraySchema = z.array(branchCoverageItemSchema).max(100);

export const updateBranchCoverageSchema = z.object({
  branchId: z.string().trim().min(1, "Branch ID is required.").max(128),
  name: z.string().trim().min(2, "Enter a branch name.").max(120),
  city: z.string().trim().min(2, "Enter a branch city / headquarters.").max(120),
  coverage: branchCoverageArraySchema,
});

export const setBranchStatusSchema = z.object({
  branchId: z.string().trim().min(1, "Invalid branch ID.").max(128),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
