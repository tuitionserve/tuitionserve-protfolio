# Design: Vacancy Salary / Fees & Free-Text Schedule

## Goal & Why
- Replace the structured day-range/time slot picker in the tuition request form with a simple blank schedule box so parents/admins can type schedules naturally (and avoid narrow-screen picker clipping).
- Display a **Salary / Fees** section on vacancy cards (and detail pages) anchored to Tuition Serve's existing rate sheet (`/rates`), ensuring offered fees never go below the published rate-sheet minimum while allowing parents/admins to offer higher amounts or mark fees negotiable.

## Non-Goals & Constraints
- No payment processing or ecommerce checkout (per `01_Tuition_Serve_Master_PRD.md`).
- No complex date/season/experience formulas for Class 10 (e.g. Kartik vs. full-year vs. experienced teacher) or multi-child multipliers — use the fixed base minimum directly to avoid brittle math.
- Tutor onboarding's `AvailabilityStep` stays unchanged (tutors still set structured availability).
- Existing Firestore `TuitionRequest` documents without the new fields continue working via read-time fallbacks.

## Approaches Considered
1. **Option A/B Hybrid (Selected):** Share the rate-sheet lookup (`src/lib/rates.ts`) between `/rates` and forms/cards. Auto-fill the grade's minimum monthly NPR on the form, allow editing/pasting any amount `>= minimum`, include a `Negotiable` option, and fall back to the rate-sheet display on legacy records without stored fees.
2. **Purely Automatic Display (Rejected):** Compute salary purely at render time from `/rates` with no form input; rejected because parents/admins could not specify higher offers, custom fees for School/Bachelor vacancies, or negotiable status.

## Design Summary

### 1. Rate-Sheet Helper (`src/lib/rates.ts`)
Shared minimum monthly rates (NPR) aligned with `src/app/rates/page.tsx`:
- `pg`, `nursery`, `lkg`, `ukg`, `grade-1`..`grade-5`: min **5,000** (`Rs. 5,000–6,000`)
- `grade-6`: min **6,000** (`Rs. 6,000`)
- `grade-7`: min **7,000** (`Rs. 7,000–8,000`)
- `grade-8`: min **8,000** (`Rs. 8,000–9,000`)
- `grade-9`: min **9,000** (`Rs. 9,000–10,000`)
- `grade-10`: min **10,000** (`Rs. 10,000–15,000`) — uses Full Academic Year baseline without Kartik/experience math
- `grade-11`, `grade-12`:
  - `all-subjects` or `4+` subjects: min **20,000** (`Rs. 20,000+`)
  - `3` subjects: min **16,000** (`Rs. 16,000–20,000+`)
  - `2` subjects: min **15,000** (`Rs. 15,000–18,000`)
  - `0–1` subject: min **12,000** (`Rs. 12,000–15,000`)
- `bachelor-level` & `SCHOOL` vacancies: no fixed floor (`null`), optional custom NPR amount and/or `Negotiable`.
- Multi-student requests: take `max(minMonthlyNpr)` across students that have a fixed-rate grade.

### 2. Form UX & Validation (No Cursor/Paste Bugs)
- **Salary / Monthly Fee (NPR)** input on `TuitionRequestForm` (and optional on `SchoolVacancyForm`):
  - Auto-fills the minimum (e.g., `8000` when Class 8 is selected) unless the user has already typed a higher custom value.
  - Allows deleting the value and typing/pasting freely (strips commas/spaces on input/validation so `"10,000"` or `"10000"` both work; never snaps back mid-keystroke).
  - Includes a **"Negotiable"** checkbox (`feeNegotiable`).
  - Client + Zod server validation enforces `monthlyFeeNpr >= minRate` whenever a fixed minimum exists (for `bachelor-level` or `SCHOOL`, either a positive amount or `feeNegotiable: true` is accepted).
- **Schedule / Availability** input on `TuitionRequestForm` (and `SchoolVacancyForm`):
  - Replaces `DayRangeAvailabilityPicker` with a single blank text input/textarea (`scheduleText`, required, trimmed, 3–300 chars).

### 3. Data Model & Display
- Add optional fields to `TuitionRequest` (`src/server/domain/types.ts`) and view projections (`PublicVacancyView`, `TutorOpportunityView`):
  - `monthlyFeeNpr?: number | null`
  - `feeNegotiable?: boolean`
  - `scheduleText?: string | null`
- Keep `availability: AvailabilitySlot[]` (stored as `[]` for new free-text requests) for backwards compatibility.
- Display **Salary / Fees** on:
  - `/vacancies` cards & `/vacancies/[slug]` summary
  - `/tutor/opportunities` cards & `/tutor/opportunities/[id]` summary
  - `/admin/tuition-requests/[id]` review detail
- Format helper:
  - If `monthlyFeeNpr` present: `Rs. 8,000/month` (plus ` (Negotiable)` if `feeNegotiable`).
  - Else if `feeNegotiable`: `Negotiable`.
  - Else (legacy docs): fallback to rate-sheet range for home tuition, or `Negotiable` for `SCHOOL` / `bachelor-level`.
- Remove the `Any day` (`day` / `dayOfWeek`) filter dropdown from `PublicVacancyFilters` and `OpportunityBrowser` so free-text schedule vacancies are never unintentionally hidden.

### 4. Testing & Verification
- Unit tests for `src/lib/rates.ts` (all grades, Grade 11/12 subject counts, multi-student max, Bachelor/School fallback, display formatter).
- Schema/action tests for `monthlyFeeNpr` minimum enforcement, higher paste values, `feeNegotiable`, `scheduleText`, and backwards-compatible `availability` rendering.
- Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and browser verification on Desktop (`1440x900`) and Mobile (`375x812`).
