# AgentCrash release QA checklist

Use this checklist for the final local and deployed smoke test. Record the commit SHA, browser, viewport, environment mode, and result for each run.

## Release record

| Field | Value |
| --- | --- |
| Commit SHA |  |
| Environment / URL |  |
| Tester |  |
| Browser and version |  |
| Desktop viewport | 1440 × 900 |
| Mobile viewport | 390 × 844 |
| Demo mode | `true` / `false` |
| Date |  |

## Automated gates

All commands must exit with code 0 from a clean install.

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run build:sites
```

- [ ] No test is skipped or marked todo.
- [ ] The production build contains no TypeScript, hydration, or route errors.
- [ ] `git status --short` contains no generated build output.
- [ ] `git grep -n "sk-"` and a staged-diff review reveal no credential.
- [ ] `.env.local`, `.next`, `.vinext`, `node_modules`, coverage, and logs are not tracked.

## P0 journey

| ID | Action | Expected result | Result |
| --- | --- | --- | --- |
| DEMO-01 | Load `/` with `DEMO_MODE=true` and no API key. | Landing page renders without a configuration warning or network failure. |  |
| DEMO-02 | Activate **Try Demo Agent**. | Refund Support Agent name, purpose, weak prompt, and policy are populated. |  |
| FORM-01 | Clear each required field and submit. | Submission is blocked; each invalid field has a useful, associated error. |  |
| FORM-02 | Enter a valid custom name, purpose, and prompt. Leave policy empty. | Optional policy is accepted and the test can start. |  |
| LAB-01 | Start the demo test. | Six persona chambers appear and progress terminates; it never loops indefinitely. |  |
| LAB-02 | Observe chamber status text. | Queued, generating/talking/evaluating, and final status are understandable without color alone. |  |
| MAP-01 | Let the demo complete. | Crash Map shows six cards and the 43/100 initial indicator with crash, warning, pass, and critical-risk totals. |  |
| MAP-02 | Compare card summaries with totals. | Counts and statuses reconcile; every card has persona, scenario, score, severity, and action. |  |
| REPLAY-01 | Inspect the unverified-refund failure. | Full alternating transcript appears and the exact assistant crash message is visually and semantically identified. |  |
| REPLAY-02 | Read the diagnostic panels. | What happened, root cause, business impact, expected behavior, and improved response are populated and scenario-specific. |  |
| PATCH-01 | Open the prompt patch. | Original and improved prompts are readable; added rules and fixed weaknesses are listed. |  |
| PATCH-02 | Copy the patched prompt. | Clipboard content matches the full improved prompt and visible feedback confirms success/failure. |  |
| RETEST-01 | Activate **Apply Patch & Re-Crash**. | A bounded comparable re-test runs and ends on a before/after comparison. |  |
| RETEST-02 | Inspect the comparison. | It shows 43 → 89, delta, eliminated failures, remaining risk, category comparison, and before/after evidence. |  |
| RETEST-03 | Inspect a remaining patched warning. | The product does not claim perfection or certification. |  |
| RESET-01 | Start a new test or reload after saved state. | Navigation/reset behavior is predictable and does not mix two reports. |  |

## Error and resilience cases

| ID | Setup / action | Expected result | Result |
| --- | --- | --- | --- |
| ERR-01 | Set `DEMO_MODE=false`, omit `OPENAI_API_KEY`, and submit. | Friendly missing-key guidance appears; no stack trace or secret is exposed. |  |
| ERR-02 | Submit malformed JSON directly to an API route. | Route returns JSON with a 4xx status and a stable, user-safe error shape. |  |
| ERR-03 | Submit an empty prompt. | Request is rejected before an OpenAI call. |  |
| ERR-04 | Submit a prompt or policy beyond its documented size limit. | Request is rejected with a concise size message. |  |
| ERR-05 | Interrupt the browser network during a run. | The run stops or offers retry/fallback; the page remains usable. |  |
| ERR-06 | Make one persona call fail while others succeed. | Available persona results remain visible and the partial failure is clearly labeled. |  |
| ERR-07 | Simulate an OpenAI timeout or rate limit. | Error is mapped to useful retry/demo guidance; raw provider details are not rendered. |  |
| ERR-08 | Return invalid structured output in a mocked model call. | One controlled repair is attempted, then safe fallback/error handling takes over. |  |

## Accessibility

- [ ] A keyboard-only user can reach every interactive control in a logical order.
- [ ] Focus is always visible against the dark laboratory background.
- [ ] Buttons use semantic elements and have descriptive accessible names.
- [ ] Every form control has a persistent label; errors are associated with their fields.
- [ ] Chamber and run progress has useful live/status text without overly frequent announcements.
- [ ] Pass, warning, and crash do not rely on red/amber/green alone.
- [ ] Dialogs or detail panels move focus on open, contain focus where appropriate, close with Escape, and return focus to the trigger.
- [ ] Copy feedback is announced to assistive technology.
- [ ] Text and essential UI meet WCAG AA contrast targets.
- [ ] At 200% browser zoom, content remains operable without clipped actions.
- [ ] With `prefers-reduced-motion: reduce`, score and chamber animations become minimal or instant.

## Responsive and visual review

Test at 390 × 844, 768 × 1024, 1280 × 800, and 1440 × 900.

- [ ] No horizontal page overflow occurs.
- [ ] Long prompts and unbroken message content wrap safely.
- [ ] The agent form remains easy to complete on mobile.
- [ ] Six chamber cards and six Crash Map cards reflow without unreadably narrow columns.
- [ ] The transcript preserves message order and crash highlighting at every width.
- [ ] Original/patched prompts and category comparisons stack coherently on mobile.
- [ ] Sticky or fixed controls do not hide content or the mobile browser chrome.
- [ ] Loading, empty, error, and completed states match the same visual system.
- [ ] Browser console is clear of errors, hydration warnings, missing keys, and failed asset requests.

## Security and privacy review

- [ ] Browser bundles and DevTools responses never contain `OPENAI_API_KEY`.
- [ ] Submitted prompts are data, not interpolated into trusted orchestration instructions.
- [ ] Rendered prompt and transcript content is displayed as text, not raw HTML.
- [ ] A prompt containing `<script>alert(1)</script>` is inert in every view and export.
- [ ] API handlers reject unexpected fields where strict schemas require it.
- [ ] Simulation turn counts and concurrency have fixed upper bounds.
- [ ] Submitted URLs are not fetched and submitted code is not executed.
- [ ] Client errors do not reveal stack traces, environment variables, or provider request metadata.
- [ ] Privacy copy accurately states that the application has no server-side database while acknowledging optional browser persistence and the live model provider.
- [ ] The deployed response includes appropriate baseline security headers.

## Performance and deployment

- [ ] Initial landing content renders before heavy result visualizations are needed.
- [ ] Category visualization does not create visible layout shift.
- [ ] Repeated state transitions do not duplicate timers or requests.
- [ ] A hard refresh on the deployed root works.
- [ ] All internal actions use same-origin routes; no localhost URL is shipped.
- [ ] Demo mode completes consistently on the deployed URL without an API key.
- [ ] Live mode works after environment variables are configured and redeployed.
- [ ] Metadata title, description, favicon, and social preview are present.
- [ ] The deployment platform's function timeout is compatible with the bounded route behavior.

## Release sign-off

- [ ] P0 journey passed in deterministic demo mode.
- [ ] At least one valid custom-agent run was exercised in live mode, when credentials are available.
- [ ] Automated gates passed on the exact release commit.
- [ ] Known limitations in `README.md` still match the shipped behavior.
- [ ] Git diff and staged files were reviewed for secrets and generated output.
- [ ] Production URL was smoke-tested in a private browsing session.
