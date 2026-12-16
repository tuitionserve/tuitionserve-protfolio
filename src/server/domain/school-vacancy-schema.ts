import { z } from "zod";
import { GRADES, SUBJECTS } from "@/lib/catalog";
import {
  slotSchema,
  validateSalaryFee,
  validateScheduleTextOrSlots,
} from "./parent-request-schema";

const GRADE_IDS = GRADES.map((g) => g.id) as [string, ...string[]];
const SUBJECT_IDS = SUBJECTS.map((s) => s.id) as [string, ...string[]];

/**
 * Admin-only: a school vacancy posted on a school's behalf after a
 * conversation with them (see school-contact.ts for the separate,
 * earlier-stage "we'd like to partner" enquiry — this is the later
 * step once there's an actual position to staff). Shaped like
 * tuitionRequestSchema (same location/availability/notes fields, same
 * downstream pipeline) but with a school + contact person instead of a
 * parent + student.
 */
export const schoolVacancySchema = z
  .object({
    institutionName: z.string().trim().min(2, "Enter the school's name.").max(200),
    contactPersonName: z.string().trim().min(2, "Enter a contact person's name.").max(120),
    contactPhone: z
      .string()
      .trim()
      .regex(/^[0-9+][0-9+\-\s]{6,19}$/, "Enter a valid phone number."),
    contactEmail: z.union([z.literal(""), z.string().trim().email("Enter a valid email.")]).nullable(),

    subjectId: z.enum(SUBJECT_IDS),
    gradeId: z.enum(GRADE_IDS),

    locationId: z.string().min(1, "Select a city."),
    tutorVisibleLocality: z.string().trim().min(2, "Enter the area/locality.").max(120),
    exactAddress: z.string().trim().min(5, "Enter the exact address.").max(300),

    monthlyFeeNpr: z
      .number()
      .int("Enter a whole NPR amount.")
      .positive("Enter a valid monthly salary/fee.")
      .max(1_000_000, "Amount is too large.")
      .nullable()
      .optional(),
    feeNegotiable: z.boolean().optional(),
    scheduleText: z.string().trim().max(300, "Keep the schedule under 300 characters.").nullable().optional(),
    slots: z.array(slotSchema).optional().default([]),

    notes: z.string().trim().max(1000).nullable(),
  })
  .superRefine((val, ctx) => {
    validateScheduleTextOrSlots(val, ctx);
    validateSalaryFee(val, null, ctx);
  });

export type SchoolVacancyInput = z.infer<typeof schoolVacancySchema>;
