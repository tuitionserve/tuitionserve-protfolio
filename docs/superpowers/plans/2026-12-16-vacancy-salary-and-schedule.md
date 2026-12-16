# Vacancy Salary / Fees & Free-Text Schedule Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add rate-sheet-backed Salary / Fees (auto-filled minimum, editable higher amounts, negotiable option) to tuition forms and vacancy cards/detail views, and replace the structured Availability slot picker on request/vacancy forms with a blank schedule box.

**Architecture:** Extract Tuition Serve's NEB rate-sheet brackets from `src/app/rates/page.tsx` into a shared pure module `src/lib/rates.ts` so `/rates`, Zod schemas, forms, and card/detail renderers share one source of truth. Extend `TuitionRequest` and its public/tutor views with optional `monthlyFeeNpr`, `feeNegotiable`, and `scheduleText` fields while preserving backward-compatible fallbacks for legacy `availability`-slot records.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5, Tailwind CSS v4, Zod 4, Vitest 4, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-16-vacancy-salary-and-schedule-design.md`

## Global Constraints
- Package manager: `pnpm` only.
- No payment processing or checkout (`01_Tuition_Serve_Master_PRD.md`).
- Use fixed baseline minimums directly from `src/app/rates/page.tsx`: PG/Nursery/LKG/UKG & Class 1–5 = `5000`, Class 6 = `6000`, Class 7 = `7000`, Class 8 = `8000`, Class 9 = `9000`, Class 10 = `10000` (no Kartik/experience calculation), Grade 11–12 = `12000` (0–1 subject), `15000` (2 subjects), `16000` (3 subjects), `20000` (`all-subjects` or 4+ subjects); Bachelor Level & School vacancies = `null` (no fixed minimum).
- Multi-student requests use `max(minMonthlyNpr)` across fixed-rate students.
- Tutor onboarding's `AvailabilityStep` stays unchanged.
- Never leak `parentId`, parent contacts, student names, or `exactAddress` in public or non-assigned tutor views.

## Review Focus
1. Pasting formatted numbers (`"10,000"`, `"Rs. 9500"`) or clearing the salary box (`""`) while typing must work without snapping back mid-keystroke.
2. Multi-student submissions (e.g., Grade 5 + Grade 8, or Grade 11 with 2 subjects + Grade 6) must enforce the `max` minimum both client-side and server-side.
3. Changing grades/subjects (including switching between `bachelor-level`, `grade-8`, and `grade-11`) must auto-fill/bump up cleanly without undercutting the new floor.
4. Legacy `TuitionRequest` records lacking `monthlyFeeNpr`, `feeNegotiable`, and `scheduleText` must fall back to rate-sheet range/baseline and formatted `availability` slots on `/vacancies`, `/vacancies/[slug]`, `/tutor/opportunities`, `/tutor/opportunities/[id]`, and `/admin/tuition-requests/[id]`, and existing callers passing `slots` must continue passing validation.
5. Removing the `Any day` filter dropdown from `/vacancies` and `/tutor/opportunities` prevents new free-text schedule vacancies (`availability: []`) from being hidden by day filters.

---

### Task 1: Shared Rate-Sheet Helper & Schedule Formatter (`src/lib/rates.ts`)

**Files:**
- Create: `src/lib/rates.ts`
- Modify: `src/app/rates/page.tsx:48-77`
- Test: `src/lib/rates.test.ts`

**Interfaces:**
- Produces:
  - `NEB_GRADE_RATES: readonly { label: string; rateText: string }[]`
  - `NEB_PLUS_TWO_RATES: readonly { label: string; rateText: string }[]`
  - `getGradeRateInfo(gradeId: string, subjectIds?: readonly string[]): { minMonthlyNpr: number | null; rangeLabel: string }`
  - `getMinimumMonthlyFeeNpr(students: ReadonlyArray<{ gradeId: string; subjectIds?: readonly string[] }>): number | null`
  - `parseNumericFeeInput(raw: unknown): number | null`
  - `formatNpr(amount: number): string`
  - `formatMonthlySalaryDisplay(input: { monthlyFeeNpr?: number | null; feeNegotiable?: boolean; postingType?: "HOME_TUITION" | "SCHOOL" | "HOME"; gradeId: string; gradeIds?: string[]; subjectIds: string[] }): string`
  - `formatVacancySchedule(scheduleText?: string | null, availability?: ReadonlyArray<{ dayOfWeek: string; startTime: string; endTime: string }>, options?: { maxSlots?: number; emptyFallback?: string }): string`

- [ ] **Step 1: Write the failing unit tests in `src/lib/rates.test.ts`**
  Cover every grade floor (`pg`..`grade-10`, `grade-11`/`grade-12` for 1/2/3/4+/`all-subjects`, `bachelor-level`), multi-student `max`, `parseNumericFeeInput` (`"10,000"`, `"Rs. 9500"`, `""`, `"abc"`), `formatMonthlySalaryDisplay` (stored amount, stored + negotiable, negotiable-only, legacy home fallback, legacy school/bachelor fallback), and `formatVacancySchedule` (`scheduleText`, legacy `availability`, truncation with `+N more`, empty fallback).
- [ ] **Step 2: Run `pnpm test src/lib/rates.test.ts`**
  Expected: FAIL (module `@/lib/rates` does not exist).
- [ ] **Step 3: Implement `src/lib/rates.ts` and update `src/app/rates/page.tsx` to render from `NEB_GRADE_RATES` and `NEB_PLUS_TWO_RATES`**
- [ ] **Step 4: Run `pnpm test src/lib/rates.test.ts`**
  Expected: PASS (all cases green).

---

### Task 2: Domain Types, Zod Schemas & Server Actions

**Files:**
- Modify: `src/server/domain/types.ts:280-314`
- Modify: `src/server/domain/parent-request-schema.ts:1-75`
- Modify: `src/server/domain/school-vacancy-schema.ts:1-54`
- Modify: `src/server/actions/parent-request.ts:67-184,196-318`
- Modify: `src/server/actions/admin-tuition-request.ts:16-62`
- Modify: `src/server/actions/school-vacancy.ts:21-90`
- Test: `src/server/security/tuition-workflow.test.ts`

**Interfaces:**
- Consumes: `getMinimumMonthlyFeeNpr`, `parseNumericFeeInput`, `formatNpr` from `src/lib/rates.ts`
- Produces:
  - `TuitionRequest` fields: `monthlyFeeNpr?: number | null`, `feeNegotiable?: boolean`, `scheduleText?: string | null`
  - Updated `tuitionRequestSchema` and `schoolVacancySchema` accepting `monthlyFeeNpr`, `feeNegotiable`, `scheduleText`, and optional `slots` (default `[]`), enforcing via `superRefine`:
    - Either `scheduleText` (3..300 chars) OR `slots.length >= 1`
    - When `minRate = getMinimumMonthlyFeeNpr(...)` is non-null: `monthlyFeeNpr` is required and must be `>= minRate`
    - When `minRate === null` (`bachelor-level` or `SCHOOL`): either `monthlyFeeNpr > 0` OR `feeNegotiable === true`

- [ ] **Step 1: Add failing schema & action tests in `src/server/security/tuition-workflow.test.ts`**
  Test: rejects Class 8 with `7500`; accepts Class 8 with `8000` and `10500` + `feeNegotiable: true`; enforces Grade 11 with 2 subjects minimum `15000`; enforces multi-student `max` (Grade 5 + Grade 8 rejects `6000`, accepts `8000`); accepts `bachelor-level` with `monthlyFeeNpr: null, feeNegotiable: true`; accepts free-text `scheduleText` with `slots: []` and persists `monthlyFeeNpr`, `feeNegotiable`, `scheduleText`; rejects blank `scheduleText` when `slots` is empty; preserves existing `slots`-only caller compatibility.
- [ ] **Step 2: Run `pnpm test src/server/security/tuition-workflow.test.ts`**
  Expected: FAIL on new schema/action assertions.
- [ ] **Step 3: Update `types.ts`, `parent-request-schema.ts`, `school-vacancy-schema.ts`, `parent-request.ts`, `admin-tuition-request.ts`, `school-vacancy.ts`**
- [ ] **Step 4: Run `pnpm test src/server/security/tuition-workflow.test.ts`**
  Expected: PASS.

---

### Task 3: Forms (`TuitionRequestForm` & `SchoolVacancyForm`)

**Files:**
- Modify: `src/components/public/tuition-request/TuitionRequestForm.tsx`
- Modify: `src/components/admin/tuition-requests/SchoolVacancyForm.tsx`
- Modify: `src/app/admin/tuition-requests/[id]/page.tsx:157-168`

**Interfaces:**
- Consumes: `getMinimumMonthlyFeeNpr`, `parseNumericFeeInput`, `formatNpr` from `src/lib/rates.ts`
- Produces:
  - `TuitionRequestForm`: auto-filled `Monthly Salary / Fee (NPR)` input (updates automatically with `minRate` until edited or when new grade's `minRate` exceeds current numeric value; never fights backspacing/pasting), `"Negotiable"` checkbox, live helper text showing rate-sheet minimum + `/rates` link, and a plain `Schedule / Availability` text box replacing `DayRangeAvailabilityPicker`.
  - `SchoolVacancyForm`: optional `Monthly Salary / Fee (NPR)` input + `"Negotiable"` checkbox, and a plain `Schedule / Availability` text box replacing slot rows.
  - Admin request detail page (`src/app/admin/tuition-requests/[id]/page.tsx`): displays `Salary / Fees` and `Schedule` using `formatMonthlySalaryDisplay` and `formatVacancySchedule`.

- [ ] **Step 1: Implement form updates in `TuitionRequestForm.tsx`, `SchoolVacancyForm.tsx`, and detail display in `src/app/admin/tuition-requests/[id]/page.tsx`**
- [ ] **Step 2: Run `pnpm typecheck && pnpm lint`**
  Expected: 0 TypeScript or ESLint errors.

---

### Task 4: Public & Tutor Queries, Vacancy Cards, Detail Pages & Filter Cleanup

**Files:**
- Modify: `src/server/queries/public-vacancies.ts:15-100`
- Modify: `src/server/queries/opportunities.ts:40-154`
- Modify: `src/app/vacancies/page.tsx:120-225`
- Modify: `src/app/vacancies/[slug]/page.tsx:205-230`
- Modify: `src/components/public/vacancies/PublicVacancyFilters.tsx:1-90`
- Modify: `src/components/tutor/opportunities/OpportunityBrowser.tsx:31-193`
- Modify: `src/app/tutor/opportunities/[id]/page.tsx:67-89`
- Modify: `src/server/security/tuition-workflow.test.ts` (projection tests)

**Interfaces:**
- Consumes: `formatMonthlySalaryDisplay`, `formatVacancySchedule` from `src/lib/rates.ts`
- Produces:
  - `PublicVacancyView` & `TutorOpportunityView` include `monthlyFeeNpr: number | null`, `feeNegotiable: boolean`, `scheduleText: string | null`.
  - Public vacancy cards (`/vacancies`) and detail (`/vacancies/[slug]`) render Salary / Fees and `formatVacancySchedule` (preserving fallback for legacy slots and rates).
  - Tutor opportunity cards (`OpportunityBrowser`) and detail (`/tutor/opportunities/[id]`) render Salary / Fees and `formatVacancySchedule`.
  - Remove `Any day` (`day` / `dayOfWeek`) filter controls from `PublicVacancyFilters.tsx` and `OpportunityBrowser.tsx`.

- [ ] **Step 1: Add failing query-projection test in `src/server/security/tuition-workflow.test.ts`**
  Verify `getPublicVacancyBySlugOrId` and `getOpportunityForTutor` expose `monthlyFeeNpr`, `feeNegotiable`, `scheduleText` without leaking `exactAddress`.
- [ ] **Step 2: Run `pnpm test src/server/security/tuition-workflow.test.ts`**
  Expected: FAIL (`monthlyFeeNpr` / `scheduleText` missing on view).
- [ ] **Step 3: Update `public-vacancies.ts`, `opportunities.ts`, `/vacancies`, `/vacancies/[slug]`, `PublicVacancyFilters.tsx`, `OpportunityBrowser.tsx`, and `/tutor/opportunities/[id]`**
- [ ] **Step 4: Run full verification gate (`pnpm typecheck && pnpm lint && pnpm test && pnpm build`) and Playwright desktop (`1440x900`) + mobile (`375x812`) visual/flow check**
  Expected: All checks pass with 0 console/page errors.
