"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { GRADES, SUBJECTS, catalogLabel, formatGradeLabels } from "@/lib/catalog";
import { formatMonthlySalaryDisplay, formatVacancySchedule } from "@/lib/rates";
import { LocationCascadeSelect, type LocationNodeLite } from "@/components/shared/LocationCascadeSelect";
import { searchOpportunities } from "@/server/actions/opportunities";
import type { PageResult } from "@/server/domain/pagination";
// DEFAULT_PAGE_SIZE specifically comes from the client-safe re-export —
// importing it (a value, not just a type) from server/domain/pagination
// would pull that file's `firebase-admin/firestore` import into the
// browser bundle and break the build (Node-only APIs).
import { DEFAULT_PAGE_SIZE } from "@/lib/pagination";
import type { TutorOpportunityView, OpportunityFilters } from "@/server/queries/opportunities";
import type { CascadeResumeState } from "@/components/tutor/onboarding/types";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const inputClass =
  "border border-outline-variant rounded-lg p-3 font-body-sm text-body-sm outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 w-full";

export function OpportunityBrowser({
  initialPage,
  provinces,
  initialCascade,
}: {
  initialPage: PageResult<TutorOpportunityView>;
  provinces: LocationNodeLite[];
  /** Pre-fills the location filter with the tutor's own area instead of starting blank. */
  initialCascade?: CascadeResumeState;
}) {
  const [subjectId, setSubjectId] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [localGovernmentId, setLocalGovernmentId] = useState<string | null>(initialCascade?.localGovernmentId ?? null);
  const [localGovernmentLabel, setLocalGovernmentLabel] = useState<string | null>(null);
  const [page, setPage] = useState(initialPage);
  // Client-side cursor stack (this browser is fully client-driven, unlike
  // the other list pages which use URL query params) — mirrors the same
  // "page N = stack of prior cursors" model as PaginationBar.
  const [cursorStack, setCursorStack] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  function currentFilters(): OpportunityFilters {
    return {
      subjectId: subjectId || undefined,
      gradeId: gradeId || undefined,
      localGovernmentId: localGovernmentId || undefined,
    };
  }

  function runSearch(filters: OpportunityFilters, nextStack: string[]) {
    startTransition(async () => {
      const found = await searchOpportunities(filters, nextStack.length > 0 ? nextStack[nextStack.length - 1]! : null);
      setPage(found);
      setCursorStack(nextStack);
    });
  }

  function handleSearch() {
    runSearch(currentFilters(), []); // a new filter search always starts back at page 1.
  }

  function clearFilters() {
    setSubjectId("");
    setGradeId("");
    setLocalGovernmentId(null);
    setLocalGovernmentLabel(null);
    runSearch({}, []);
  }

  function goNext() {
    if (!page.nextCursor) return;
    runSearch(currentFilters(), [...cursorStack, page.nextCursor]);
  }

  function goPrevious() {
    runSearch(currentFilters(), cursorStack.slice(0, -1));
  }

  const rangeStart = cursorStack.length * DEFAULT_PAGE_SIZE + 1;
  const rangeEnd = cursorStack.length * DEFAULT_PAGE_SIZE + page.items.length;

  return (
    <div className="flex flex-col gap-lg">
      <details className="bg-surface-container-lowest border border-surface-variant rounded-xl">
        <summary className="flex items-center gap-2 p-lg cursor-pointer font-label-md text-label-md text-on-surface list-none">
          <MaterialIcon name="tune" className="text-lg" />
          Filters
          {localGovernmentLabel && (
            <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">
              — {localGovernmentLabel}
            </span>
          )}
        </summary>
        <div className="px-lg pb-lg flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select className={inputClass} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">Any subject</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
            <select className={inputClass} value={gradeId} onChange={(e) => setGradeId(e.target.value)}>
              <option value="">Any grade</option>
              {GRADES.map((g) => (
                <option key={g.id} value={g.id}>{g.label}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="font-label-md text-label-md text-on-surface-variant mb-2">
              Narrow further within your city — defaults to your own area
            </p>
            <LocationCascadeSelect
              provinces={provinces}
              requireWard={false}
              initialProvinceId={initialCascade?.provinceId}
              initialDistrictId={initialCascade?.districtId}
              initialLocalGovernmentId={initialCascade?.localGovernmentId}
              initialDistricts={initialCascade?.districts}
              initialLocalGovernments={initialCascade?.localGovernments}
              onChange={(id, label) => {
                setLocalGovernmentId(id);
                setLocalGovernmentLabel(label);
              }}
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSearch}
              disabled={pending}
              className="bg-primary-container text-on-primary font-label-md text-label-md rounded-lg px-6 py-3 shadow-sm hover:shadow-md transition-all disabled:opacity-60"
            >
              {pending ? "Searching..." : "Search"}
            </button>
            <button type="button" onClick={clearFilters} className="font-label-md text-label-md text-secondary">
              Clear filters
            </button>
          </div>
        </div>
      </details>

      {page.items.length === 0 ? (
        <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-lg">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            No tuitions match your filters right now. Try clearing a filter or checking back later.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {page.items.map((op) => {
            const salaryText = formatMonthlySalaryDisplay({
              monthlyFeeNpr: op.monthlyFeeNpr,
              feeNegotiable: op.feeNegotiable,
              postingType: op.postingType,
              gradeId: op.gradeId,
              gradeIds: op.gradeIds,
              subjectIds: op.subjectIds,
            });
            const scheduleSummary = formatVacancySchedule(op.scheduleText, op.availability, {
              maxSlots: 2,
              emptyFallback: "",
            });
            return (
              <Link
                key={op.id}
                href={`/tutor/opportunities/${op.id}`}
                className="bg-surface-container-lowest border border-surface-variant rounded-xl p-lg flex items-center justify-between gap-4 hover:shadow-md transition-all"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-label-md text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                        op.postingType === "SCHOOL"
                          ? "bg-tertiary-container/40 text-on-tertiary-container"
                          : "bg-secondary-container/50 text-on-secondary-container"
                      }`}
                    >
                      {op.postingType === "SCHOOL" ? "School" : "Home Tuition"}
                    </span>
                    <p className="font-label-md text-label-md text-on-surface">
                      {formatGradeLabels(op.gradeId, op.gradeIds)}{" "}
                      {op.subjectIds.map((s) => catalogLabel(SUBJECTS, s)).join(", ")}
                    </p>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {op.tuitionUid} · {op.tutorVisibleLocality}
                    {op.branchCity ? `, ${op.branchCity}` : ""}
                    {op.postingType === "SCHOOL" && op.institutionName ? ` · ${op.institutionName}` : ""}
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface mt-1">
                    <span className="text-on-surface-variant">Salary / Fees:</span>{" "}
                    <span className="font-medium">{salaryText}</span>
                    {scheduleSummary ? ` · ${scheduleSummary}` : ""}
                  </p>
                </div>
                <span className="font-label-md text-label-md text-primary-container shrink-0">View Details</span>
              </Link>
            );
          })}
        </div>
      )}

      {(page.items.length > 0 || cursorStack.length > 0) && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {page.items.length === 0
              ? "No matches on this page"
              : page.totalIsApproximate
                ? `Showing ${rangeStart}-${rangeEnd}${page.hasNextPage ? " (more matches available)" : ""}`
                : `Showing ${rangeStart}-${rangeEnd} of ${page.totalCount}`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={goPrevious}
              disabled={pending || cursorStack.length === 0}
              className="font-label-md text-label-md text-secondary border border-secondary px-4 py-2 rounded-lg hover:bg-surface-container transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={pending || !page.hasNextPage}
              className="font-label-md text-label-md text-secondary border border-secondary px-4 py-2 rounded-lg hover:bg-surface-container transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
