# Decision Receipt — Locked Product Design

**Status:** LOCKED for Build Week MVP  
**Version:** 1.1  
**Locked:** July 14, 2026  
**Submission track:** Work & Productivity  
**Target submission deadline:** July 21, 2026, 5:00 PM PT / July 22, 2026, 4:00 AM Tbilisi

## Submission amendment — July 16, 2026

This amendment supersedes conflicting runtime and persistence requirements below while preserving the product thesis, interaction design, safety boundaries, and core loop.

- The judge-ready MVP is intentionally local-first and persists receipts in browser storage. Accounts, Supabase, Postgres, and Drizzle move to post-submission scope.
- Deterministic local extraction, comparison, and pattern synthesis are the default runtime. They are first-class product behavior, not a mock or a hidden substitute.
- The OpenAI Responses API remains a fully implemented optional adapter. The interface must label output as GPT-5.6 only when the response actually came from that adapter.
- GPT-5.6 is used through Codex to build, test, debug, and refine the project. Paid OpenAI API access is not required for the deployed judge experience.
- Email reminders through Resend are an optional enhancement. A user can complete every core flow without providing an email address or configuring Resend.
- The submission story and demo must clearly distinguish Codex-assisted development, deterministic runtime analysis, seeded fixtures, and optional provider-backed output.

Reason: promotional Codex credits do not fund OpenAI API requests. A zero-configuration experience is more reliable for judges and keeps the product's claims verifiable without weakening its central value.

## 1. Product in one sentence

Decision Receipt turns a short description of a decision into a falsifiable record, then later compares the expected and actual outcome so the user can improve how they make decisions.

**Tagline:** Make decisions. Keep the reasoning. Learn what you get wrong.

## 2. Product thesis

People record what they decided but rarely preserve what they believed at the time. After the outcome is known, memory rewrites the original reasoning. This hindsight bias prevents useful learning.

Decision Receipt closes that loop:

1. Capture the decision before its outcome is known.
2. Convert vague reasoning into explicit, measurable expectations.
3. Freeze the receipt so it cannot silently change.
4. Compare the prediction with reality on a chosen review date.
5. Identify recurring judgment patterns across reviewed receipts.

The product is not a decision adviser. It does not recommend an option, rank choices, or claim that a decision was objectively good or bad. It preserves the user's reasoning and helps the user evaluate its calibration later.

## 3. Target user and job

### Primary user

A founder, product manager, engineering lead, independent professional, or operator who makes consequential decisions weekly and wants to learn from outcomes without maintaining a complicated journal.

### Core job to be done

> When I make a decision under uncertainty, help me preserve what I expect and why in less than one minute, then bring it back when the outcome is knowable so I can improve my judgment.

### Initial decision types

- Hiring or contractor selection
- Product scope and prioritization
- Vendor or tool selection
- Launch, pricing, and marketing choices
- Technical architecture choices
- Personal professional commitments

The UI does not create separate workflows for these types in the MVP.

## 4. Success criteria

### User success

- A first-time user can create and lock a useful receipt in under 60 seconds.
- The receipt contains a measurable expected outcome and at least one falsifiable assumption.
- A review can be completed in under 90 seconds.
- After three reviewed receipts, the product can state one evidence-backed pattern or explicitly say there is not enough evidence.

### Demo success

Within three minutes, judges can understand the problem, create a receipt from natural language, review a historical receipt, and see a grounded cross-receipt insight.

### Technical success

- Every model response consumed by the application validates against a strict schema.
- Core flows remain usable when the model call fails: input is preserved and retry is possible.
- Seeded demo data makes the full learning loop testable without waiting for time to pass.
- A fresh judge can run the project from the README or use the deployed demo.

## 5. Locked product principles

1. **Receipt, not chat.** The primary output is a compact artifact, never an open-ended conversation.
2. **User owns the judgment.** The model structures and compares; it does not decide.
3. **Falsifiable over eloquent.** Specific expected outcomes beat polished summaries.
4. **One minute in, one minute out.** Every core interaction must be short.
5. **Evidence before insight.** Pattern claims must cite the receipts that support them.
6. **Honest uncertainty.** The product says “not enough evidence” instead of inventing a pattern.
7. **Immutable history.** A locked receipt is versioned; edits create a visible revision.

## 6. MVP scope

### Must ship

- Text-based decision capture
- GPT-5.6 extraction into a structured draft receipt
- Inline editing and explicit “Lock receipt” action
- Receipt list with `Upcoming`, `Due`, and `Reviewed` states
- Receipt detail with original input and frozen structured record
- Outcome review flow
- GPT-5.6 comparison of expected versus actual outcome
- Evidence-backed pattern insight after at least three reviews
- Seeded demo mode with a complete historical example
- Responsive desktop/mobile web UI
- Error, loading, empty, and insufficient-evidence states
- Deployed demo, test instructions, README, and submission video

### Explicitly out of scope

- AI recommendations about which option to choose
- Open-ended assistant or chat interface
- Teams, comments, sharing, or organization workspaces
- Email, Slack, calendar, or task-manager integrations
- Push/email reminders or background jobs
- Voice recording or transcription
- File uploads
- Native mobile applications
- Complex analytics, charts, or scoring dashboards
- Gamification, streaks, or leaderboards
- Billing
- User-configurable prompt templates
- Retrieval from external sources

Anything in the out-of-scope list requires a post-submission design revision.

## 7. Core domain language

- **Receipt:** The frozen record of a decision and the user's expectations.
- **Draft:** Editable AI-structured receipt before the user locks it.
- **Review:** The recorded real-world outcome and comparison against the receipt.
- **Pattern:** A cautious, evidence-backed observation across at least three reviewed receipts.
- **Calibration:** How closely confidence and predictions match actual outcomes.

Avoid “correct decision,” “bad decision,” and “AI verdict.” Outcomes can be poor even when reasoning was sound, and vice versa.

## 8. Information architecture

The application has four routes:

| Route | Purpose |
|---|---|
| `/` | Receipt inbox and primary “Record a decision” action |
| `/new` | Natural-language capture, structured draft, and lock action |
| `/receipts/:id` | Frozen receipt, review state, and evidence |
| `/insights` | One or more evidence-backed patterns, or insufficient-evidence state |

Global navigation contains only **Receipts**, **Insights**, and **New receipt**.

## 9. Primary user flows

### Flow A — Create and lock a receipt

1. User selects **New receipt**.
2. User sees one prompt: “What are you deciding, what do you expect, and why?”
3. User enters free text and selects **Make receipt**.
4. The server asks GPT-5.6 for a structured draft.
5. If essential information is missing, the draft includes at most one concise clarification question. The user answers it and the server regenerates the affected fields.
6. User edits any field directly.
7. User selects a confidence value from 50%, 60%, 70%, 80%, or 90%.
8. User chooses or confirms the review date.
9. User selects **Lock receipt**.
10. The application stores an immutable version and shows the receipt detail.

The draft fields are:

- Decision
- Expected outcome
- Up to three key assumptions
- What would prove the expectation wrong
- Confidence
- Review date

### Flow B — Review an outcome

1. A due receipt appears first in the inbox.
2. User selects **Review outcome**.
3. User answers: “What actually happened?”
4. Optional binary toggles record whether each original assumption held.
5. GPT-5.6 generates a structured comparison.
6. User confirms or edits the factual comparison.
7. The review is saved and the receipt moves to `Reviewed`.

The review contains:

- Actual outcome
- Prediction result: `met`, `partly_met`, `not_met`, or `unclear`
- Assumptions that held or failed
- One concise lesson stated as an observation, not advice
- Evidence links to the exact receipt fields used

### Flow C — Learn across receipts

1. After three completed reviews, the user opens **Insights**.
2. GPT-5.6 receives only normalized receipt and review fields.
3. It returns zero to three candidate patterns.
4. Each pattern must reference at least two receipt IDs and state its evidence strength.
5. Patterns without sufficient support are rejected by application validation.
6. The user can open each cited receipt from the pattern card.

Example:

> **Integration time is repeatedly underestimated.** In 3 of 4 technical decisions, delivery took at least 50% longer than expected. Confidence was 80% or higher in two of them.

## 10. Interface specification

### Visual direction

The product should feel like a calm paper record rather than an analytics dashboard.

- Warm off-white canvas
- Near-black text
- One restrained accent color for actions and due states
- Flat surfaces with thin rules; no gradients or glass effects
- Editorial typography with tabular numerals for dates and confidence
- Generous whitespace and a maximum reading width around 720px
- Subtle “receipt” motif through separators and timestamp treatment, not literal torn-paper decoration

### Inbox

- Header: product name, navigation, primary action
- Intro line: “Decisions waiting to teach you something.”
- Due receipts first, then upcoming, then reviewed
- Each row shows decision title, status, review date, confidence, and a single context action
- Empty state contains one sample decision and the **Record your first decision** action

### New receipt

- One large textarea, character guidance, and a single primary action
- Three rotating examples below the field; examples are clickable but not templates
- Draft appears on the same page after generation
- All draft fields are visibly editable
- Lock action explains: “Locking preserves what you believed before the outcome.”

### Receipt detail

- Prominent decision and locked timestamp
- Expected outcome and confidence paired visually
- Assumptions as numbered statements
- Disconfirming signal in a distinct bordered block
- Original input available under a disclosure
- Review call-to-action appears only when due or when demo mode permits it
- Revisions, if any, display as an audit trail

### Insights

- No chart in the MVP
- A pattern card includes claim, evidence strength, sample size, and cited receipts
- If fewer than three reviews exist: “Three reviewed decisions are needed before patterns are useful.”

### Required states

- Initial empty state
- Generating draft skeleton
- Draft validation error
- Network/model failure with preserved input and retry
- Receipt due
- No reviews yet
- Insufficient evidence
- Successful review
- Seeded demo indicator

## 11. AI design

### API and model

- Use the OpenAI Responses API through the official JavaScript SDK.
- Default model: `gpt-5.6` via environment variable `OPENAI_MODEL`.
- Use Structured Outputs for all application-facing generations.
- Use low or medium reasoning effort and short output limits; the task is structured judgment, not long-form generation.
- Never call the model directly from the browser. All requests pass through server routes.

The model choice is locked for the contest because the brief explicitly requires GPT-5.6. The environment variable exists for testing and future migration, not to vary the submission model.

### Call 1 — Draft receipt

**Input:** User text, today's date, user timezone.  
**Output schema:**

```ts
type ReceiptDraft = {
  decision: string;
  expectedOutcome: string;
  assumptions: string[]; // 1..3
  disconfirmingSignal: string;
  suggestedReviewDate: string; // ISO date
  clarificationQuestion: string | null; // at most one
};
```

Rules:

- Preserve the user's meaning and avoid adding facts.
- Make the expected outcome observable where possible.
- Ask one clarification only when a missing fact prevents a falsifiable receipt.
- Do not recommend an option or assess whether the decision is wise.
- Do not infer confidence; confidence belongs to the user.

### Call 2 — Review comparison

**Input:** Frozen receipt plus user-provided actual outcome and assumption toggles.  
**Output schema:**

```ts
type ReviewComparison = {
  result: "met" | "partly_met" | "not_met" | "unclear";
  comparison: string;
  assumptionFindings: Array<{
    assumptionIndex: number;
    status: "held" | "failed" | "unclear";
    evidence: string;
  }>;
  lesson: string;
};
```

Rules:

- Compare only against the frozen receipt.
- Treat missing outcome information as unclear.
- Do not moralize or prescribe future action.
- The lesson must be an observation supported by the supplied record.

### Call 3 — Pattern synthesis

**Input:** Normalized fields from at least three reviewed receipts.  
**Output schema:**

```ts
type PatternSet = {
  patterns: Array<{
    claim: string;
    evidence: string;
    receiptIds: string[]; // at least 2
    strength: "tentative" | "moderate" | "strong";
  }>;
};
```

Rules:

- Return at most three patterns.
- Return an empty array when evidence is insufficient.
- Do not diagnose personality traits.
- Do not generalize beyond the recorded decision types.
- Cite only receipt IDs included in the input.

### AI quality safeguards

- Validate every response with Zod before persistence.
- Reject invented receipt IDs and malformed date values.
- Log request duration, result type, validation status, and anonymized error category; do not log raw decision text in production.
- Store the model name and prompt version with every generated artifact.
- Keep prompt templates versioned in the repository.
- Provide deterministic fixtures for UI and end-to-end tests.

## 12. Data model

### `users`

- `id`
- `email`
- `created_at`

### `receipts`

- `id`
- `user_id`
- `status`: `draft | locked | due | reviewed`
- `original_input`
- `decision`
- `expected_outcome`
- `assumptions`: JSON array
- `disconfirming_signal`
- `confidence`: integer, 50–90
- `review_date`
- `locked_at`
- `created_at`
- `updated_at`
- `prompt_version`
- `model_name`

### `receipt_revisions`

- `id`
- `receipt_id`
- `revision_number`
- `snapshot`: JSON
- `reason`
- `created_at`

### `reviews`

- `id`
- `receipt_id`
- `actual_outcome`
- `result`
- `comparison`
- `assumption_findings`: JSON array
- `lesson`
- `reviewed_at`
- `prompt_version`
- `model_name`

### `pattern_snapshots`

- `id`
- `user_id`
- `patterns`: JSON array
- `source_receipt_ids`: JSON array
- `created_at`
- `prompt_version`
- `model_name`

Authorization rule: every query is scoped to the authenticated user's ID. Seeded demo records belong to a dedicated demo identity and are read-only except within an ephemeral demo session.

## 13. Technical architecture

### Locked stack

- Next.js with TypeScript and App Router
- React Server Components by default; client components only for interactive forms
- Tailwind CSS plus a small token layer in CSS variables
- Supabase for Postgres and passwordless authentication
- Drizzle ORM for explicit schema and migrations
- OpenAI JavaScript SDK using the Responses API
- Zod for request and model-output validation
- Vitest for unit/integration tests
- Playwright for critical end-to-end flows
- Vercel for deployment

### Server boundaries

- Browser submits to typed Next.js server actions or route handlers.
- Server validates ownership and input before database or OpenAI access.
- OpenAI key and Supabase service credentials remain server-only.
- Model outputs are treated as untrusted input until schema validation succeeds.

### Application services

```text
UI -> Receipt service -> Database
                   \-> OpenAI receipt extractor

UI -> Review service  -> Database
                    \-> OpenAI comparison generator

UI -> Insight service -> Database
                     \-> OpenAI pattern synthesizer
```

### Status derivation

`due` is derived when a locked, unreviewed receipt has `review_date <= today` in the user's timezone. It does not require a scheduled job.

## 14. Security, privacy, and safety

- Collect only email and decision content.
- Include a visible warning not to enter secrets, regulated personal data, or confidential employer information into the public demo.
- Use row-level security in Supabase and server-side ownership checks.
- Escape rendered text; user input is never rendered as HTML.
- Rate-limit AI endpoints per user and IP.
- Cap capture and outcome inputs at 4,000 characters.
- Do not expose prompts, keys, stack traces, or raw provider errors to the client.
- Add account data deletion after the hackathon if time permits; it is not a submission blocker.
- Position insights as reflective observations, not financial, medical, employment, or legal advice.

## 15. Acceptance criteria

### Receipt creation

- Given meaningful input, a valid draft appears with all required fields.
- Input remains intact after timeout, provider error, or schema failure.
- The user can edit every generated field before locking.
- The system will not lock without decision, expected outcome, assumption, disconfirming signal, confidence, and review date.
- A locked receipt records timestamp, model, prompt version, and complete snapshot.

### Review

- Only the receipt owner can create a review.
- A receipt can have only one active review in the MVP.
- The comparison cannot cite information absent from the receipt or actual-outcome input.
- Ambiguous outcome input produces `unclear`, not a fabricated conclusion.

### Insights

- Insights are unavailable before three receipts are reviewed.
- Every displayed pattern cites at least two accessible receipts.
- Deleting or changing source data invalidates the cached pattern snapshot.

### Experience

- Core flows work at 375px and 1280px widths.
- All actions are keyboard reachable and visibly focused.
- Form controls have labels and errors are announced accessibly.
- No core page has a dead end.

## 16. Test plan

### Unit tests

- Zod schemas accept valid and reject malformed model outputs.
- Status derivation respects timezone and boundary dates.
- Pattern validator rejects unknown or insufficient receipt citations.
- Confidence values outside the allowed set fail validation.
- Prompt builders exclude unrelated user records.

### Integration tests

- Create draft with mocked OpenAI response.
- Preserve input and return recoverable state on model failure.
- Lock a receipt transactionally.
- Review a receipt and persist comparison metadata.
- Enforce user ownership on all mutations.
- Invalidate pattern snapshot after a new review.

### End-to-end tests

1. Sign in, create, edit, and lock a receipt.
2. Open a seeded due receipt, record an outcome, and confirm the review.
3. Open insights and navigate from a pattern to its cited receipt.
4. Retry after simulated provider failure.
5. Complete primary flow on a mobile viewport.

### Manual quality checks

- Run ten varied capture examples and inspect fact preservation.
- Run five ambiguous outcomes and confirm conservative `unclear` behavior.
- Verify empty, loading, error, due, reviewed, and insufficient-evidence states.
- Test deployed project in an incognito browser using judge instructions.
- Confirm README setup from a fresh clone.

## 17. Seeded demo story

Use a fictional product lead, **Maya**, with three reviewed receipts and one new decision.

Historical receipts should establish a real but cautious pattern:

1. Chose a custom analytics build; expected two weeks; actual delivery took five weeks because data migration was underestimated.
2. Chose a CRM migration; expected one week; actual delivery took three weeks because integration cleanup was underestimated.
3. Reduced launch scope; expected a one-week delay reduction; outcome matched the expectation.

The live demo creates a fourth receipt from:

> “We are choosing the faster contractor for the billing integration even though they cost 20% more. I expect the integration to be live within three weeks because they have worked with this payment provider before. If it takes more than four weeks, the premium was probably not worth it.”

Expected pattern after reviewing historical data:

> Integration work has been underestimated in 2 of 2 relevant reviewed decisions. Both misses involved hidden migration or cleanup work.

This is evidence-backed and specific; it must not become “Maya is bad at estimating.”

## 18. Three-minute demo script

### 0:00–0:20 — Problem

“We remember what we decided, but once we know the outcome, we rewrite why we expected it to work. That makes it almost impossible to improve our judgment.”

### 0:20–1:05 — Capture

- Paste the contractor decision.
- Generate the draft.
- Point out measurable outcome, assumptions, and disconfirming signal.
- Set 80% confidence and lock it.

### 1:05–1:55 — Review

- Open a seeded due receipt.
- Enter its actual outcome.
- Show the model comparing reality only against the frozen expectation.
- Confirm the concise lesson.

### 1:55–2:35 — Learn

- Open Insights.
- Show the integration-time pattern.
- Open one cited receipt to demonstrate evidence traceability.

### 2:35–3:00 — Technical implementation and close

- State that Codex was used to build and test the product.
- State that GPT-5.6 powers schema-constrained receipt extraction, outcome comparison, and grounded pattern synthesis.
- Close: “Decision Receipt does not make decisions for you. It makes sure your decisions can teach you something.”

## 19. Build plan

### Day 1 — July 14: Foundation

- [ ] Lock this design document
- [ ] Initialize repository and Next.js application
- [ ] Configure formatting, linting, tests, and environment validation
- [ ] Create design tokens and base layout
- [ ] Create Supabase project, Drizzle schema, migrations, and seed strategy
- [ ] Add README skeleton and decision log
- [ ] Preserve the primary Codex session ID for the Devpost submission

**Exit criterion:** Application boots, database connects, CI checks run, and core schema is migrated.

### Day 2 — July 15: Receipt capture

- [ ] Build inbox empty state and `/new` capture screen
- [ ] Implement receipt draft schema and prompt v1
- [ ] Integrate GPT-5.6 through the Responses API
- [ ] Implement clarification, inline editing, validation, and locking
- [ ] Add unit and integration tests for extraction and failure recovery

**Exit criterion:** A user can turn free text into an edited, locked receipt.

### Day 3 — July 16: Inbox and review

- [ ] Build receipt list, status derivation, and detail page
- [ ] Implement review form and assumption toggles
- [ ] Implement comparison schema and prompt v1
- [ ] Persist confirmed review and metadata
- [ ] Add review tests and error states

**Exit criterion:** The complete capture-to-review loop works with mocked and live model responses.

### Day 4 — July 17: Insights and demo data

- [ ] Implement pattern schema, prompt, validation, and caching
- [ ] Build Insights insufficient-evidence and pattern states
- [ ] Create Maya seed dataset
- [ ] Add evidence navigation from patterns to receipts
- [ ] Test unsupported and weak-evidence cases

**Exit criterion:** Three reviewed receipts produce cautious, traceable insights.

### Day 5 — July 18: Product polish

- [ ] Complete responsive styling and interaction states
- [ ] Add authentication and row-level security checks
- [ ] Add rate limiting and safe error mapping
- [ ] Complete keyboard and accessibility pass
- [ ] Add demo-mode indicator and judge path

**Exit criterion:** The deployed product feels coherent on desktop and mobile and has no visible incomplete state.

### Day 6 — July 19: Verification and deployment

- [ ] Complete Playwright flows
- [ ] Run manual model-quality evaluation set
- [ ] Test fresh-clone setup
- [ ] Deploy production demo
- [ ] Test incognito judge access and recovery from failure
- [ ] Capture screenshots and backup demo recording

**Exit criterion:** All critical tests pass and judges can access a stable demo without assistance.

### Day 7 — July 20: Story and submission

- [ ] Record and edit the under-three-minute demo
- [ ] Finish README with setup, architecture, sample data, and Codex/GPT-5.6 usage
- [ ] Write Devpost title, tagline, description, and technical narrative
- [ ] Add repository license and testing instructions
- [ ] Confirm category, repository access, deployment URL, and Codex `/feedback` session ID
- [ ] Submit at least 24 hours before the deadline

**Exit criterion:** Submission is complete, testable, and backed up.

### July 21: Buffer only

- [ ] Fix submission-blocking defects only
- [ ] Re-check public video, repository, deployment, and Devpost fields
- [ ] Do not add features or redesign core flows

## 20. Codex usage narrative

Maintain a lightweight `docs/BUILD_LOG.md` during implementation with:

- Major tasks delegated to Codex
- Important architectural or UX decisions made with Codex
- Tests, debugging, and refactors performed with Codex
- Places where generated code was reviewed or changed by the developer
- The primary `/feedback` Codex session ID

The final README should identify specific examples rather than claiming that Codex “built everything.” Judges need to see genuine effort, technical judgment, and a working non-trivial implementation.

## 21. Submission checklist

- [ ] Working deployed project
- [ ] Work & Productivity category selected
- [ ] Public repository or private access granted to required judging accounts
- [ ] README contains exact setup steps and sample data
- [ ] README explains where Codex accelerated development
- [ ] README explains all three GPT-5.6 calls
- [ ] Under-three-minute public YouTube demo with audio
- [ ] Demo explicitly covers both Codex and GPT-5.6 usage
- [x] Codex `/feedback` session ID recorded: `019f6110-6eb3-7582-964f-a2b253291473`
- [ ] Judge test URL and any credentials verified
- [ ] Supported platform stated: modern desktop and mobile browsers
- [ ] License present
- [ ] No secrets or private data committed

## 22. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Product feels like a generic AI journal | Enforce receipt artifact, immutability, falsifiability, review loop, and cited patterns |
| Pattern generation overclaims | Minimum sample size, citation validation, conservative prompt, empty result allowed |
| User input is too vague | Ask at most one high-value clarification and keep fields editable |
| Waiting for review dates makes the demo impossible | Seed complete historical receipts and allow review of a clearly marked demo receipt |
| Authentication or database setup consumes build time | Use Supabase's integrated auth/database and keep a documented demo identity |
| Model response breaks the UI | Structured Outputs, Zod validation, typed fixtures, preserved input, retry |
| Scope expands during build | Apply the change-control rule below |
| Demo network failure | Keep a backup recording and deterministic fixture mode available for local presentation |

## 23. Change-control rule

This document is locked. A proposed change enters the MVP only if all four statements are true:

1. It is required for a listed acceptance criterion or submission requirement.
2. It can be completed and tested in four hours or less.
3. It does not introduce a new external integration, user role, or primary route.
4. Removing it would materially weaken the three-minute demo.

Otherwise, record it under “Post-MVP” and continue the locked plan.

### Post-MVP candidates

- Calendar and email reminders
- Team decision rooms
- Decision templates by domain
- Voice capture
- Import from Slack, Linear, Notion, or email
- Private local-only mode
- Confidence calibration charts after a meaningful sample size
- Export and deletion controls

## 24. Final locked decisions

- **Name:** Decision Receipt
- **Track:** Work & Productivity
- **Primary audience:** Individual knowledge workers and operators
- **Primary object:** Immutable decision receipt
- **Core loop:** Capture → Lock → Review → Learn
- **AI posture:** Structurer and comparator, never adviser
- **MVP input:** Text only
- **MVP platform:** Responsive web application
- **Model:** GPT-5.6 through the Responses API
- **Architecture:** Next.js, Supabase/Postgres, Drizzle, Vercel
- **Demo strategy:** One live receipt plus seeded historical reviews
- **Feature-freeze date:** End of July 18, 2026
- **Target submission date:** July 20, 2026

No open product or architecture decisions remain for the MVP.
