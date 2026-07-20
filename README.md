# Decision Receipt

Decision Receipt preserves what someone expected before an outcome was known, then brings the decision back at the right time to compare expectation with reality.

**Core loop:** Capture → Lock → Review → Learn

The product is not a decision adviser. It structures a user's own reasoning, freezes it before hindsight can rewrite it, and later surfaces evidence-backed patterns.

**Live demo:** [decision-receipt-build-week.vercel.app](https://decision-receipt-build-week.vercel.app)

## Judge-ready experience

The complete product works without accounts, paid services, or API credentials:

- Responsive receipt inbox with seeded historical examples
- Natural-language receipt capture using a deterministic local analysis engine
- Editable decision, expected outcome, assumptions, disconfirming signal, confidence, and review date
- Locked receipts persisted in the browser
- Outcome comparison against the frozen receipt
- Conservative per-assumption findings and an explicit unclear state
- Cross-receipt pattern synthesis with receipt-level evidence
- Optional scheduled email reminders through Resend

The interface labels every generated result by its actual source. With the default configuration judges see **Local analysis** or **Seeded fixture**—never a simulated model claim.

## Run locally

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables are required for the core experience. Use **Use the demo example** on the new-receipt screen for a quick capture flow; the seeded receipts provide immediately reviewable history and evidence-linked insights.

## Architecture

- Next.js App Router, React, and TypeScript
- Zod validation at API and persistence boundaries
- Browser-local persistence for a zero-configuration, private MVP
- Deterministic, tested local engines for extraction, review comparison, and pattern synthesis
- Optional OpenAI Responses API adapter with schema-constrained output
- Optional Resend adapter for scheduled reminders
- Vitest, Testing Library, and Playwright coverage

Local-first storage is a deliberate Build Week scope choice. It keeps personal decision content in the user's browser and gives every judge the same reliable experience without authentication or shared demo data. It is not presented as multi-device persistence.

## Optional integrations

Neither integration is required to run or judge the project.

To exercise the optional OpenAI adapter:

```bash
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-5.6
```

When no key is configured—or when the provider reports a quota or billing error—the same endpoints return clearly labeled local analysis. The application never represents that fallback as a model response.

To schedule outcome reminders through Resend:

```bash
RESEND_API_KEY=re_...
REMINDER_FROM_EMAIL=Decision Receipt <reminders@your-domain.com>
NEXT_PUBLIC_APP_URL=https://your-public-app.example
```

Reminders are scheduled for 9:00 AM in the browser's local timezone. The capture form limits dates to the scheduling window. Leaving the email field blank keeps the receipt flow completely local.

## How Codex and GPT-5.6 were used

Codex with GPT-5.6 was the development partner for the project. It accelerated:

- Converting the product specification into a working vertical slice
- Designing and implementing the responsive editorial interface
- Building the schemas, API contracts, local engines, persistence adapter, and reminder flow
- Creating unit, component, API-contract, and browser-flow tests
- Diagnosing TypeScript, ESLint, hydration, routing, and responsive-layout issues
- Reviewing the judge journey and reconciling the implementation with the submission narrative

The resulting code is a non-trivial working implementation; the runtime does not depend on paid API access. The optional Responses API adapter demonstrates how the same validated contracts can accept model output when credentials are available.

## Human-owned decisions

- The problem: hindsight rewrites the reasoning behind decisions
- The artifact: a compact immutable receipt rather than a chat
- The core loop: Capture → Lock → Review → Learn
- The boundary: structure and compare, never recommend or judge
- The platform: a responsive website rather than iOS or Telegram
- The MVP posture: local-first, zero-configuration, and honest about every analysis source
- The submission track: Work & Productivity

## Verify

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

The Playwright flow is available through `pnpm test:e2e` in an environment where a browser process can launch.

## Product and build records

- [Locked product design](outputs/DECISION_RECEIPT_LOCKED_DESIGN.md)
- [Codex build log](docs/BUILD_LOG.md)

## Submission record

- Track: Work & Productivity
- Live judge URL: https://decision-receipt-build-week.vercel.app
- Source repository: https://github.com/r3d5/decision-receipt
- Primary Codex `/feedback` session ID: `019f6110-6eb3-7582-964f-a2b253291473`

## License

MIT
