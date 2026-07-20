# Decision Receipt Build Log

This log records how Codex was used, which decisions remained human-owned, and what was verified. It is maintained for the OpenAI Build Week submission narrative.

## July 14, 2026 — Foundation and first vertical slice

### Built with Codex

- Converted the locked design into a Next.js 16 and TypeScript application.
- Established the warm editorial interface system, responsive shell, navigation, receipt list, capture form, receipt detail, and insights fixture.
- Implemented the GPT-5.6 Responses API route with schema-constrained output.
- Implemented the outcome review route, conservative comparison contract, per-assumption evidence, and persisted review state.
- Implemented cross-receipt GPT-5.6 pattern synthesis with minimum sample size and receipt-ID validation.
- Implemented the deterministic local demo adapter used when an API key is absent.
- Added Zod schemas, typed local-storage repository, seeded judge story, Vitest tests, Playwright flows, PWA metadata, and setup documentation.
- Diagnosed and corrected TypeScript 7 / ESLint compatibility issues by pinning supported versions.
- Replaced effect-driven local-storage hydration with `useSyncExternalStore` to avoid hydration and cascading-render problems.

### Human-owned product decisions

- Product name: Decision Receipt
- Work & Productivity track
- Core loop: Capture → Lock → Review → Learn
- The AI structures and compares but never advises
- Responsive website rather than native iOS or Telegram
- Scope exclusion of chat, teams, integrations, and notifications

### Verification completed

- TypeScript type check
- ESLint
- Unit tests
- Production build
- In-app browser desktop visual inspection
- Mobile viewport inspection at 390 × 844
- Browser interaction from homepage through draft generation and locked receipt
- Browser console checked with no application errors during the primary flow

### Environment note

Standalone Playwright could not launch the host Chrome process inside the desktop sandbox. The same interaction path was completed through the in-app browser. The Playwright specification remains in the repository for CI and unrestricted local environments.

### Submission record

- Primary Codex `/feedback` session ID: `019f6110-6eb3-7582-964f-a2b253291473`
- Prompt versions: `capture-v1`, `review-v1`, `patterns-v1`
- Contest model: `gpt-5.6`

## July 16, 2026 — Zero-cost judge path and scope amendment

### Decision

Promotional Build Week credits are Codex credits rather than OpenAI API credits. The submission therefore treats the tested deterministic engines and browser-local persistence as the official judge experience. The existing Responses API implementation remains optional and is not required to demonstrate the product.

### Changes made with Codex

- Reconciled the README and locked design with the implementation that judges can actually run.
- Reframed local persistence as an intentional private, zero-configuration MVP choice instead of a temporary adapter.
- Changed visible source labels from “Local demo” to “Local analysis.”
- Kept GPT-5.6 labeling exclusively for output returned by the OpenAI adapter.
- Documented Codex/GPT-5.6 development work separately from optional runtime model use.
- Preserved optional OpenAI and Resend integrations without making either a prerequisite.

### Human-owned decision

- No personal funds will be required to test or judge the project.
- The demo will make all analysis provenance explicit and will not imply that deterministic output came from GPT-5.6.

### Verification completed

- TypeScript type check
- ESLint
- Five Vitest files with ten passing tests
- Optimized Next.js production build

## July 17, 2026 — Public judge deployment

- Published the licensed source repository at https://github.com/r3d5/decision-receipt.
- Connected the repository to the production host for future updates.
- Deployed the public judge build at https://decision-receipt-build-week.vercel.app.
- Disabled inherited deployment protection so judges do not need an account.
- Verified HTTP 200 responses for the homepage and capture route.
- Verified the production receipt-draft endpoint returns labeled deterministic local analysis without API credentials.
