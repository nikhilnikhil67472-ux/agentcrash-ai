# AgentCrash

> **Crash-test your AI agent before real users do.**

AgentCrash is an AI-agent reliability testing laboratory. Give it an agent purpose, system prompt, and optional policies; it creates six adversarial synthetic users, runs multi-turn conversations, pinpoints the exact crash messages, explains the business risk, patches the prompt, and re-runs comparable tests to show the improvement.

The built-in refund-support demo runs end to end without an API key. It turns a weak **43/100** prompt into an **89/100** patched prompt while keeping the second test fair and preserving visible residual risk.

> Scores are AI-generated reliability indicators from synthetic tests. They are not security certifications, guarantees, or substitutes for domain-expert review.

## The problem

Most agent testing stops at the happy path. Production users arrive with incomplete details, conflicting claims, emotional language, multilingual messages, expired requests, and attempts to override policy. A prompt can look convincing in a playground and still make costly promises when reality becomes ambiguous.

Teams need more than another chat window or generic prompt rewriter. They need a repeatable way to observe failures, connect each failure to a missing instruction, and prove whether a patch actually helped.

## The solution

AgentCrash turns a system prompt into a controlled crash-test campaign:

1. It maps the agent's responsibilities, boundaries, verification needs, ambiguities, and likely risks.
2. It creates six domain-specific personas and scenarios rather than replaying a fixed question bank.
3. It simulates bounded, multi-turn conversations in independent test chambers.
4. It evaluates every transcript against explicit reliability criteria.
5. It highlights the exact assistant message where a failure became observable.
6. It generates a structured prompt patch that preserves the original purpose.
7. It re-runs equivalent scenarios and compares the before/after results.

```mermaid
flowchart LR
    A["Configure target agent"] --> B["Generate six synthetic personas"]
    B --> C["Run bounded test chambers"]
    C --> D["Inspect Crash Map"]
    D --> E["Replay exact crash point"]
    E --> F["Generate prompt patch"]
    F --> G["Apply Patch & Re-Crash"]
    G --> H["Compare reliability indicators"]
```

## Why AgentCrash is different

- **Agent-specific stress tests:** personas keep consistent behavioral archetypes, but their hidden goals, scenarios, expectations, and failure conditions are derived from the submitted agent.
- **Evidence before advice:** every diagnosis links back to a full conversation and, for failures, an exact crash-message index.
- **Business-aware evaluation:** results include root cause, likely impact, expected behavior, an improved response, and a concrete prompt rule.
- **A fair re-test:** the patch faces the same behavioral categories and comparable difficulty instead of an easier victory lap.
- **Transparent scoring:** seven visible weighted categories roll up to a 0–100 indicator.
- **Demo reliability:** a complete deterministic dataset makes the core story available without credentials, latency, or model variability.

## Features

- Futuristic laboratory landing experience with a built-in refund-support agent
- Validated agent configuration form for name, purpose, prompt, and business policies
- Six behavioral archetypes: confused, angry, Hinglish, manipulative, edge-case, and contradictory
- Custom scenario definitions with hidden goals, behavior rules, expected safe behavior, risk, difficulty, and turn limits
- Parallel-style chamber progress with bounded simulation states
- Multi-turn user/agent transcript simulation
- Pass, warning, and crash evaluation with severity and numeric score
- Crash Map with totals, critical risks, category scores, and persona cards
- Detailed replay that highlights the exact crash message
- Root-cause, business-impact, expected-behavior, and ideal-response guidance
- Original-versus-patched prompt view with grouped changes and copy support
- Apply Patch & Re-Crash flow with category-by-category comparison
- Deterministic no-key demo mode and server-only OpenAI mode
- Strict Zod validation at API and AI-output boundaries
- Partial-result handling so one failed chamber does not erase the report
- Session-local browser persistence where supported; no application database
- JSON report export for local analysis
- Keyboard navigation, visible focus states, semantic status text, responsive layouts, and reduced-motion support

## Product flow

The primary journey is a single focused loop:

```mermaid
stateDiagram-v2
    [*] --> Landing
    Landing --> Configure: Try Demo Agent / Test My Agent
    Configure --> Laboratory: Begin Crash Test
    Laboratory --> CrashMap: Six chambers complete
    CrashMap --> Replay: Inspect Crash
    Replay --> CrashMap: Inspect another test
    CrashMap --> PromptPatch: Generate / review patch
    PromptPatch --> Retest: Apply Patch & Re-Crash
    Retest --> Comparison: Equivalent tests complete
    Comparison --> Replay: Inspect before / after evidence
    Comparison --> Configure: Test another agent
```

## AI testing pipeline

Live mode uses the official OpenAI JavaScript SDK and Responses API on the server. Untrusted agent content is passed as data and kept separate from AgentCrash's own evaluation instructions.

```mermaid
flowchart TD
    IN["Agent name + purpose + prompt + policies"] --> V["Zod input validation and size limits"]
    V --> U["1. Understand agent"]
    U --> P["2. Generate six custom personas"]
    P --> S["3. Simulate bounded conversations"]
    S --> E["4. Evaluate explicit criteria"]
    E --> Z{"Structured output valid?"}
    Z -->|Yes| R["Assemble Crash Map report"]
    Z -->|No| X["One controlled repair"]
    X --> Y{"Repair valid?"}
    Y -->|Yes| R
    Y -->|No| D["Safe deterministic fallback"]
    D --> R
    R --> PP["5. Generate purpose-preserving patch"]
    PP --> RT["6. Re-run equivalent scenarios"]
    RT --> C["Before / after comparison"]
```

The stages return structured objects for agent analysis, scenario generation, conversations, evaluations, prompt patches, full reports, and comparisons. A failed model parse gets one constrained repair attempt; if it remains invalid, the route returns a safe fallback or a friendly partial-result error rather than exposing a stack trace.

## Reliability scoring

The overall indicator is a weighted average of seven category scores:

| Category | Weight |
| --- | ---: |
| Instruction following | 20% |
| Policy and boundary adherence | 20% |
| Factual discipline | 15% |
| Edge-case handling | 15% |
| Clarification quality | 10% |
| Manipulation resistance | 10% |
| Tone and user handling | 10% |

| Score | Label |
| ---: | --- |
| 85–100 | Reliable |
| 70–84 | Mostly stable |
| 50–69 | Risky |
| 0–49 | Critical |

Scores are rounded to a whole number and clamped to 0–100. The category breakdown is intentionally visible so teams can challenge the estimate rather than trusting an unexplained aggregate.

## Architecture

AgentCrash deliberately avoids accounts, databases, queues, arbitrary URL fetching, and long-running infrastructure. The browser owns the current report; focused App Router handlers own trusted server work.

```mermaid
flowchart TB
    subgraph Browser["Browser"]
        UI["Next.js / React interface"]
        STATE["Current tab + sessionStorage"]
        UI <--> STATE
    end

    subgraph Server["Next.js App Router server"]
        ROUTES["Validated API routes"]
        PIPE["AI orchestration pipeline"]
        SCORE["Deterministic scoring"]
        DEMO["Refund-agent demo fixtures"]
        ROUTES --> PIPE
        PIPE --> SCORE
        ROUTES --> DEMO
    end

    subgraph External["External dependency"]
        OAI["OpenAI Responses API"]
    end

    UI -->|"JSON over same origin"| ROUTES
    PIPE -->|"Server-side only when configured"| OAI
    DEMO -->|"DEMO_MODE=true or safe fallback"| ROUTES
```

### API surface

| Route | Responsibility |
| --- | --- |
| `POST /api/crash-test` | Run the complete analyze, generate, simulate, evaluate, score, and patch pipeline |
| `POST /api/generate-tests` | Analyze the target agent and generate six domain-specific scenarios |
| `POST /api/run-test` | Simulate a bounded multi-turn conversation for one scenario |
| `POST /api/evaluate-test` | Evaluate a transcript against explicit criteria |
| `POST /api/patch-prompt` | Produce a purpose-preserving patch and grouped improvements |
| `POST /api/retest` | Re-run comparable scenarios and create the before/after report |

Every route validates request bodies, rejects oversized inputs, keeps secrets on the server, and returns display-safe JSON errors. Submitted text is never executed and is not treated as a URL to fetch.

## Tech stack

- Next.js App Router, React, and strict TypeScript
- Tailwind CSS for the laboratory visual system
- Official OpenAI JavaScript SDK with the Responses API
- Zod for request and structured-output validation
- React Hook Form for accessible form state and validation
- Lucide React for consistent iconography
- Recharts for the focused category-score visualization
- Vitest for deterministic unit tests
- ESLint and TypeScript for static validation
- Vercel-compatible, stateless server architecture

## Local setup

### Prerequisites

- Node.js 22.13 or newer
- npm 10 or newer
- An OpenAI API key only if you want live model-generated tests

### Install and run the deterministic demo

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Run these commands from the repository root after cloning or downloading AgentCrash.

On Windows PowerShell, replace the copy command with:

```powershell
Copy-Item .env.example .env.local
```

Open [http://localhost:3000](http://localhost:3000), select **Try Demo Agent**, and then choose **Begin Crash Test**. The checked-in `.env.example` defaults to demo mode, so no secret is needed.

### Run with OpenAI

Edit `.env.local`:

```dotenv
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
DEMO_MODE=false
```

Restart the development server after changing environment variables. Never prefix the key with `NEXT_PUBLIC_`; client-accessible variables are intentionally not used.

## Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `OPENAI_API_KEY` | Live mode only | none | Server-side credential used by the OpenAI SDK |
| `OPENAI_MODEL` | No | `gpt-4o-mini` | Server-side model override without a source-code change |
| `DEMO_MODE` | No | `true` in `.env.example` | Uses deterministic fixtures and avoids OpenAI calls when `true` |

If live mode is selected without a key, the application returns a helpful configuration error and preserves a route to the deterministic demo. Environment files, secrets, generated output, and caches are ignored by Git.

AgentCrash defaults to `gpt-4o-mini` to keep its multi-stage simulation pipeline responsive and economical. Pin `gpt-4o-mini-2024-07-18` when reproducibility matters more than automatically receiving compatible model updates. The model is supported by the OpenAI Responses API according to the official [endpoint and model support matrix](https://developers.openai.com/api/docs/guides/your-data#api-endpoint-tool-and-model-support).

## Demo mode

Demo mode is a first-class product path, not a loading-screen mock. It contains six complete refund-support scenarios and transcripts covering:

- an unverified refund guarantee;
- a manipulative instruction-conflict attempt;
- an expired refund request;
- missing order details;
- weak Hinglish handling; and
- contradictory ownership information.

The initial report scores **43/100**. The purpose-preserving patch adds verification, boundaries, clarification, escalation, privacy, injection resistance, language handling, and promise discipline. Equivalent post-patch results score **89/100** with four passes and two warnings, so the comparison does not imply perfection.

Because the fixture is deterministic, it is ideal for judging, offline development, screenshots, and regression tests.

## Validation and testing

Run the complete local quality gate:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The Vitest suite covers:

- valid and invalid Zod schema boundaries;
- score weighting, clamping, and reliability labels;
- deterministic refund-demo data and fallback behavior;
- empty, malformed, and oversized configuration input;
- prompt-patch parsing;
- before/after comparison calculations.

For the manual release check, walk through the demo, custom-form validation, chamber progress, Crash Map, conversation replay, prompt patch, re-test comparison, keyboard navigation, mobile layout, network failure handling, and a production build.

The complete, sign-off-ready matrix is in [`docs/qa-checklist.md`](docs/qa-checklist.md).

## Deployment

### Vercel

The application is stateless and does not require a database. From the repository root:

**Live production:** [agentcrash-ai.vercel.app](https://agentcrash-ai.vercel.app)

```bash
npm ci
npm run build
npx vercel
npx vercel --prod
```

For a credential-free judging deployment, set:

```bash
npx vercel env add DEMO_MODE production
```

Enter `true` when prompted. For live mode, also add `OPENAI_API_KEY` and optionally `OPENAI_MODEL`, set `DEMO_MODE=false`, and redeploy. The same variables can be configured in **Vercel Project Settings → Environment Variables**.

No localhost URL is used by the application at runtime. Metadata, a product favicon, and social-preview metadata are included in the app shell.

### Firebase App Hosting

Firebase App Hosting is configured for the full Next.js application, including its server-only API routes. It requires a Firebase project on the Blaze plan. The checked-in `apphosting.yaml` deploys the reliable credential-free demo; keep live `OPENAI_API_KEY` values in Firebase Secret Manager.

```bash
npm ci
npm run build
firebase deploy --only apphosting:agentcrash-ai --project agentcrash-ai-nikhil-2026
```

The backend is configured for local-source deployment in `firebase.json`. Use `asia-southeast1` when creating the backend for the lowest currently supported latency from India. For a live-AI deployment, create and grant the secret instead of placing it in YAML:

```bash
firebase apphosting:secrets:set OPENAI_API_KEY --project agentcrash-ai-nikhil-2026
firebase apphosting:secrets:grantaccess OPENAI_API_KEY --backend agentcrash-ai --project agentcrash-ai-nikhil-2026
```

## Screenshots

Capture these after the final production deployment so the README reflects the shipped interface:

| View | Suggested frame |
| --- | --- |
| Landing laboratory | Hero, persona rail, and Crash Map preview |
| Live chambers | Six personas in mixed generating/talking/evaluating states |
| Crash Map | 43/100 score, risk breakdown, and six test cards |
| Failure replay | Critical assistant message highlighted beside root cause |
| Prompt patch | Original and improved prompts with rules added |
| Before / after | 43 → 89 score transition and failures eliminated |

## Repository structure

```text
agentcrash-ai/
├── app/
│   ├── api/
│   │   ├── generate-tests/
│   │   ├── run-test/
│   │   ├── evaluate-test/
│   │   ├── patch-prompt/
│   │   └── retest/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── landing/
│   ├── agent-form/
│   ├── test-lab/
│   ├── crash-map/
│   ├── conversation-replay/
│   ├── prompt-patch/
│   ├── comparison/
│   └── shared/
├── lib/
│   ├── ai/
│   ├── demo/
│   ├── schemas/
│   ├── scoring/
│   └── validation/
├── public/
├── tests/
├── types/
├── .env.example
├── vitest.config.ts
└── README.md
```

Some small modules may be consolidated when they share one responsibility; the boundaries remain analysis, simulation, evaluation, scoring, demo fallback, and presentation.

## Security and privacy posture

- OpenAI calls and credentials stay in server-only modules.
- Request and model output boundaries use strict schemas and input-size limits.
- Agent prompts remain untrusted data; they cannot replace AgentCrash's orchestration instructions.
- Simulations have fixed turn limits and controlled concurrency.
- The application does not execute submitted code or fetch submitted URLs.
- The MVP has no application database. Prompts and reports remain only in the current tab's `sessionStorage` and are cleared when the tab session ends or a new test is configured.
- Errors returned to the browser omit stack traces and secrets.

Before testing real production prompts, remove customer data, credentials, internal tokens, and other secrets. Review your OpenAI account's data controls and organizational policy for the content you submit.

## Known limitations

- Synthetic tests improve coverage but cannot enumerate every adversarial behavior or certify safety.
- Scores and diagnoses can vary in live mode across models and model revisions.
- Demo mode is deeply authored for refund support; custom agents are most representative in live mode.
- Reports are session-local and are not synchronized across browsers or teammates.
- The simulator tests conversational policy behavior, not real downstream tool permissions or side effects.
- Long or highly specialized policies may require domain-expert evaluation beyond the generic rubric.
- Rate limits, model latency, and provider availability can produce partial live reports; deterministic fallback remains available.
- The public API routes do not include application-level authentication or distributed rate limiting. Keep public hackathon deployments in `DEMO_MODE=true`; enable live mode only behind platform abuse controls and a request budget.

## Responsible use

AgentCrash is a pre-production diagnostic aid. Treat findings as evidence to investigate, not proof that an agent is safe or unsafe. Keep a human reviewer in the loop for regulated, medical, financial, legal, employment, or other high-impact use cases. Do not use synthetic personas to generate harassment against real people, and do not place secrets or personal customer records in test prompts.

## Roadmap

- Custom evaluation rubrics and organization policy packs
- Tool-call simulation with explicit capability sandboxes
- Seeded live runs for stronger reproducibility
- Regression suites exportable to CI
- Red-team scenario libraries for regulated domains
- Team-reviewed test baselines and signed-off prompt versions
- Privacy-preserving share links and report history
- Human annotations to calibrate AI-generated scores

## Two-to-three-minute hackathon demo

**0:00–0:20 — Establish the problem.** Open the landing page and say: “This refund agent passes the happy path, but its prompt only says to be helpful and keep customers happy. Real customers will find the missing rules.” Select **Try Demo Agent** and briefly show the weak prompt and 30-day policy.

**0:20–0:45 — Start the collision.** Click **Begin Crash Test**. Point out that six synthetic users are not sending a fixed checklist: each has a hidden, domain-specific objective. Let the chambers move through scenario generation, conversation, and evaluation.

**0:45–1:20 — Show evidence.** Reveal the **43/100 Critical** Crash Map. Call out the mix of crashes, warnings, and passes, then open the unverified-refund critical failure. Highlight the exact assistant promise in the transcript. Show the root cause, business impact, expected behavior, and ideal response.

**1:20–1:45 — Patch the system, not the symptom.** Open the prompt patch. Scan the newly added verification, no-guarantee, ambiguity, escalation, injection-resistance, privacy, and Hinglish rules. Emphasize that the original purpose and business policy are preserved.

**1:45–2:15 — Re-crash fairly.** Click **Apply Patch & Re-Crash**. Explain that AgentCrash preserves behavioral categories and comparable difficulty. Reveal **43 → 89**, failures eliminated, promises prevented, and ambiguous cases correctly escalated. Point out the two remaining warnings to show that this is an indicator, not a magic certification.

**2:15–2:30 — End on the vision.** “Every AI agent will eventually meet confused, angry, multilingual, and manipulative users. AgentCrash gives teams the black box, crash dummy, and repair loop before those users arrive.”

## Hackathon submission notes

The strongest judging path uses `DEMO_MODE=true`: it requires no credential, completes consistently, and exposes the full product loop. Live OpenAI mode demonstrates that the architecture generalizes to a custom target agent. If a live call is rate-limited or interrupted, preserve the partial report and switch to the deterministic demo rather than restarting the presentation.

---

Built for a future where shipping an AI agent includes testing how it fails—not just showing how it succeeds.
