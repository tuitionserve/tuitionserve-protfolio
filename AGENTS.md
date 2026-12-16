# Tuition Serve — Project Agent Rules & Post-Change Skill Gate

Authoritative product, role, UX, domain, and technical specifications live in `docs/01_Tuition_Serve_Master_PRD.md` through `docs/09_Tuition_Serve_Technical_Reference.md`. Never invent product behavior that contradicts `docs/`.

## Stack & Non-Negotiables
- **Stack**: Next.js 16 (App Router, `src/app/`), React 19, TypeScript 5, Tailwind CSS v4, Framer Motion 13, Zod 4, Vitest 4.
- **Package Manager**: Use `pnpm` only (never `npm` or `yarn`).
- **Server-Only Firebase Access**: Auth, Firestore, and Storage operations happen strictly in trusted server code via `firebase-admin`. Keep `firestore.rules` and `storage.rules` locked (`allow read, write: if false;`) and delegate any `firestore.rules` change to `firestore-rules-author`.
- **Token Discipline**: Exclude `node_modules/`, `.next/`, and logs via `.geminiignore`. Search with `rg` first and read only needed line ranges.

## Required Skills Before & After Every Change

### 1. Before Any Feature, Workflow, or Schema Change
- Load `/requirements-compliance`, `/tuition-workflow`, `/tutor-lifecycle`, and `/domain-data-integrity` to preserve immutable IDs (Tutor UID, Tuition UID, application, assignment, notification) and admin-mediated workflows.
- For multi-step features or bug triage, use `/brainstorming` + `/writing-plans` or `/debugging-root-cause` (project skill).

### 2. After Every UI, Page, Component, CSS, or Motion Edit (`src/app/**`, `src/components/**`)
- Apply `/uiux-product-fidelity` and `/uiux-visual-qa` (match `tuition_serve_home (3).html` visual baseline, Inter typography, light system, and `04_Tuition_Serve_Wireframe_Specification.md`).
- Apply `/frontend-design`, `/web-design-guidelines`, `/vercel-react-best-practices`, and `/vercel-composition-patterns`.
- If editing Framer Motion or animations, apply `/web-physics-animations`, `/animate`, and `/animation-performance` (compositor-only `transform`/`opacity` + `prefers-reduced-motion`).
- For public pages (`/`, `/vacancies`, `/courses`, `/blog`, `/request-tutor`, `/privacy-policy`, `/terms-of-service`), check `/frontend-seo`, `/social-metadata-hardening`, `/copyright-and-ip-compliance`, and `/gdpr-compliance` (and `/blog-writing-guide` for blog content).
- Run `/playwright-skill` (or `/e2e-release-validation`) against the local dev server on Desktop (`1440x900`) and Mobile (`375x812`) to verify layout, console errors, and flows.

### 3. After Every Backend, Auth, API, Location, Messaging, Notification, or File Edit (`src/app/api/**`, `src/lib/**`, `scripts/**`)
- Enforce `/role-authorization` and `/saas-authorization` across all four roles (`Public`, `Tutor`, `Branch Admin`, `Super Admin` — no separate Staff role) and branch scope.
- Enforce `/backend-security-coder` and `/api-security-best-practices` (Zod input validation, `ts_session` httpOnly cookie checks, `CRON_SECRET` checks on `/api/cron/*`).
- Enforce `/location-data-engineering` and `/location-privacy` (never leak exact parent home addresses to tutors).
- Enforce `/document-file-security` (CV snapshots and signed URL access checks), `/messaging-engineering` (Admin ↔ Tutor only), and `/notification-engineering` (deduplicated domain events).
- Verify with `/api-contract-testing`, `/qa-adversarial-testing`, and `/test-driven-development` (negative auth, duplicate submit, race conditions).

### 4. Security, Performance & Pre-Release Audits (After Auth/Route Edits or Before Deploy)
- Run `/security-audit`, `/xss-html-injection`, `/broken-authentication`, `/hunt-business-logic`, `/vulnerability-scanner`, and `/cloudflare-security-audit` / `/turnstile-spin` (authorized local/staging checks only; confirm before active URL probes).
- Run `/performance-engineering` and `/frontend-lighthouse` for Core Web Vitals and query/bundle health.
- Run `/production-devops`, `/production-audit`, `/vibecode-production-qa-validator`, and `/codebase-cleanup-deps-audit` before production deploy.

## Mandatory Verification Gate (Every Change)
Before reporting any change complete, apply `/verification-before-completion` and run the relevant checks after your final edit:
- `pnpm typecheck`
- `pnpm lint`
- `pnpm test`
- `pnpm build` (whenever pages, routes, layouts, or `next.config.ts` change)
- `pnpm validate-locations` (whenever `data/` or location scripts change)

Report exact commands run and actual observed results; never claim a check passed without running it after the final edit.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
