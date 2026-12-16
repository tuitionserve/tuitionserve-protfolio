"use client";

import Link from "next/link";
import { formatNpr } from "@/lib/rates";
import {
  errorTextClass,
  fieldWrapClass,
  inputClass,
  labelClass,
  sectionClass,
} from "@/components/public/tuition-request/formStyles";

interface SalaryAndScheduleFieldsProps {
  minRateNpr: number | null;
  monthlyFeeInput: string;
  onMonthlyFeeChange: (value: string) => void;
  feeNegotiable: boolean;
  onFeeNegotiableChange: (checked: boolean) => void;
  scheduleText: string;
  onScheduleTextChange: (value: string) => void;
  feeError?: string;
  scheduleError?: string;
  feeHint?: string;
  schedulePlaceholder?: string;
}

export function SalaryAndScheduleFields({
  minRateNpr,
  monthlyFeeInput,
  onMonthlyFeeChange,
  feeNegotiable,
  onFeeNegotiableChange,
  scheduleText,
  onScheduleTextChange,
  feeError,
  scheduleError,
  feeHint,
  schedulePlaceholder,
}: SalaryAndScheduleFieldsProps) {
  const defaultHint =
    minRateNpr !== null
      ? `Rate-sheet minimum for the selected class is ${formatNpr(minRateNpr)}/month. You can enter a higher amount.`
      : "Enter the proposed monthly salary/fee in NPR, or mark it as negotiable.";

  return (
    <>
      <div className={sectionClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline-md text-headline-md text-on-surface">Monthly Salary / Fee</h2>
          <Link
            href="/rates"
            target="_blank"
            rel="noopener noreferrer"
            className="font-label-md text-label-md text-primary-container hover:underline underline-offset-2"
          >
            View rate sheet →
          </Link>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant -mt-2">{feeHint ?? defaultHint}</p>

        <div className={fieldWrapClass}>
          <label className={labelClass} htmlFor="monthlyFeeNpr">
            Offered monthly salary / fee (NPR)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-label-md text-label-md text-on-surface-variant">
              Rs.
            </span>
            <input
              id="monthlyFeeNpr"
              type="text"
              inputMode="numeric"
              className={`${inputClass} pl-11`}
              value={monthlyFeeInput}
              onChange={(e) => onMonthlyFeeChange(e.target.value)}
              placeholder={minRateNpr !== null ? String(minRateNpr) : "e.g. 12000"}
              aria-invalid={Boolean(feeError)}
              aria-describedby={feeError ? "monthlyFeeNpr-error" : undefined}
              required={minRateNpr !== null || !feeNegotiable}
            />
          </div>
          {feeError && (
            <p id="monthlyFeeNpr-error" role="alert" className={errorTextClass}>
              {feeError}
            </p>
          )}
        </div>

        <label
          htmlFor="feeNegotiable"
          className="inline-flex items-center gap-2.5 font-body-sm text-body-sm text-on-surface cursor-pointer select-none w-fit"
        >
          <input
            id="feeNegotiable"
            type="checkbox"
            checked={feeNegotiable}
            onChange={(e) => onFeeNegotiableChange(e.target.checked)}
            className="h-4 w-4 rounded border-outline-variant accent-primary-container cursor-pointer"
          />
          <span>Negotiable (open to discussion with tutor)</span>
        </label>
      </div>

      <div className={sectionClass}>
        <h2 className="font-headline-md text-headline-md text-on-surface">Availability / Schedule</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant -mt-2">
          Type your preferred days and timing.
        </p>
        <div className={fieldWrapClass}>
          <label className={labelClass} htmlFor="scheduleText">
            Preferred schedule
          </label>
          <textarea
            id="scheduleText"
            rows={2}
            className={inputClass}
            value={scheduleText}
            onChange={(e) => onScheduleTextChange(e.target.value)}
            placeholder={schedulePlaceholder ?? "e.g. Sunday to Friday, 5:00 PM – 7:00 PM"}
            aria-invalid={Boolean(scheduleError)}
            aria-describedby={scheduleError ? "scheduleText-error" : undefined}
            required
          />
          {scheduleError && (
            <p id="scheduleText-error" role="alert" className={errorTextClass}>
              {scheduleError}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
