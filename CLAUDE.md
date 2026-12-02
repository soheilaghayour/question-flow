# question-flow

Read order: this file → `docs/task-contract.md` → `DECISIONS.md`.
Authority: `docs/task-contract.md` (the contract) > `DECISIONS.md` > `CLAUDE.md` — the
higher wins; the lower is corrected in the same commit.

## One fact, one home

Every fact lives in one place; every other place links to it, never copies it. Code
constants have one source.

| Place                                  | Its one job                                                                                                         |
| :------------------------------------- | :------------------------------------------------------------------------------------------------------------------ |
| the contract (`docs/task-contract.md`) | the data and payload rules                                                                                          |
| `DECISIONS.md`                         | judgment calls (a one-sentence bold headline, then its reason), open PM questions, rejected and left-out approaches |
| `README.md`                            | what the app is, how it's built, how to run it and contribute                                                       |
| `CLAUDE.md`                            | how to work in this repo                                                                                            |
| git commits, GitHub issues and PRs     | the history: what was done and why                                                                                  |
| code comments                          | only a *why* the code can't show                                                                                    |

## Commands

See [`README.md` → Running it](README.md#running-it).

## Structure

```
server/
  app.ts                # createApp(): Express 5 app and routes (no listen)
  index.ts              # entry point: binds PORT and logs URL
src/
  routes.tsx            # URL → page (react-router)
  layout/               # App: header + <main> around every page (AppHeader, LanguageSwitch)
  pages/
    job-overview/       # JobOverviewPage: job info + Apply button (job switcher for the 3 configs)
    apply-flow/         # ApplyFlow: the wizard, step in ?step=N, with its components and logic
      useJobWizard.ts   # job id → job, prefilled answers, wizard steps
      prefill.ts        # profile_field → initial answers (only if valid for the question)
      screening.ts      # evaluate rules → { passed, failed }
      payload.ts        # answers → exact contract payload
      questions/        # one component per question type + registry.ts, Field, OptionGroup, FileDrop
    submit-confirmation/ # SubmitConfirmation: confirmation after submit
  components/
    ui/                 # design system: Button, Input, Radio, Checkbox, Text, Card, ErrorText, ...
    JobSummary.tsx      # shared app component: job title + company
  data/                 # single import point: root fixtures (jobs/, profile.json) enter here
    schema.ts           # zod schemas (job, question types, profile)
    normalize.ts        # per-question safeParse: drop invalid → dedupe IDs → + warnings
  i18n/                 # en.ts, de.ts (UI text only)
  utils/                # helpers shared across screens (appliedJobs)
  test/                 # test-only helpers (renderRoute: the app at a URL on a memory router; testBuilders)
```

## Naming conventions

| What                  | Style                         | Example                                      |
| :-------------------- | :---------------------------- | :------------------------------------------- |
| Folders               | lowercase / kebab-case        | `components/ui`, `job-overview`              |
| React component files | PascalCase (= component name) | `JobOverviewPage.tsx`, `NumericQuestion.tsx` |
| Other TS files        | camelCase                     | `screening.ts`, `fileToBase64.ts`            |
| Tests                 | next to the file, same name   | `screening.test.ts`                          |
| Variables / functions | camelCase                     | `buildPayload`, `questionId`                 |
| Types / components    | PascalCase                    | `NumericQuestion`, `AnswerPayload`           |
| Constants             | UPPER_SNAKE_CASE              | `MAX_FILE_SIZE_BYTES`                        |

**Import aliases:** `@/*` → `src/*`; fixtures via `@jobs/*` and `@profile`. Relative
imports only within the same folder.

**Contract keys stay snake_case.** Keys defined by the contract (`job_id`, `profile_field`,
`max_choices`, `must_be_below`, `content_type`, `file_name`, …) and enum values like
`3_months` are never renamed. No case-conversion layer. TS types for contract data use
the snake_case keys exactly.

**Names say what they hold or do, file names too.** No general name (`data`, `res`, `tmp`,
`item`, `utils.ts`, `helpers.ts`) where a specific one exists. A folder holds a category, so
a category name like `utils/` is its specific name.

## Rules that never change

- Code lives next to its only user, in the nearest folder all its users share; `pages/` holds only screens, so code used by several screens lives in the `src/` root folder for its kind (`components/`, `utils/`, `data/`). Tests don't count as users: a file's folder tells a reader who uses it.
- Code that makes a decision (validating, prefilling, screening, building the payload, splitting steps) only takes data and returns data: no React, no DOM, no side effects. Code that talks to the browser or React lives in its own files: decisions stay testable without rendering.
- Every job config goes through `normalizeJob()` before use: raw configs lie.
- Adding a question type = new component + one registry entry: the flow never switches on type.
- Colors only by role (`text-error`, `bg-primary`); palette colors like `red-600` exist only inside `@theme`: design changes stay one-line.
- `components/ui/` is the design system: generic building blocks that know nothing about jobs or questions, so it is placed by kind, not by its users. Shared app-specific components sit directly in `components/`.
- The screen component itself only adds layout classes (flex, grid, gap, spacing, width: `flex`, `gap-4`, `py-10`, `max-w-2xl`); every other component, shared or colocated, adds only layout and box styling (text styling goes through `Text`/`Heading`), builds on `ui/` components and never uses raw form controls (`<input>`, `<button>`, `<textarea>`, `<select>`); labels and fieldsets are structure, not controls: the `ui/` component is the semantic layer, and a raw control outside `ui/` teaches that `ui/` is optional.
- Screen folders are kebab-case and flat by default; a subfolder only for a cohesive group (`apply-flow/questions/`): a reader scans one folder per screen.
- Don't abstract until code is duplicated three times, and no wrapper component that only forwards props: wrong abstractions cost more than duplication.
- Implement only what the current issue asks: scope creep hides review surface.
- Prefer one principle to exceptions: if a case doesn't fit a rule, the rule is usually worded wrong — state the one principle that covers the case; an exception that can't be avoided gets its reason written next to it: exceptions multiply and hide the real rule.
- Used code stays; unused code is deleted, together with every doc line that names it: a reader trusts that what the docs name exists.
- The contract (`docs/task-contract.md`) is the source of truth; every rule in it has a test, each job config has an integration test, and every fixed bug gets a regression test (one that fails if the bug comes back); code with no logic of its own, like a ui component that only styles a native control, needs no test: untested rules rot, fixed bugs return, and a test of code with no logic only re-tests the browser.
- TypeScript strict, no `any`: the contract types are the safety net.
- Let TypeScript infer; annotate only where it checks something — contract shapes, discriminated results, empty containers, nullable state, `unknown` at trust boundaries: redundant annotations are noise that drifts.
- Prefer flat lookup tables with `satisfies` over generic helpers and conditional types: a reader sees the mapping, the compiler still checks coverage.
- A function doing several jobs is split into named helpers behind one public function; tests go through the public function: each step reads on its own, and tests stay on the seam callers use.
- JSX stays declarative: side effects and multi-line handlers are named functions outside the returned JSX: the markup reads as structure, the behavior has a name.
- State variants are discriminated unions, not several optional flags: impossible combinations can't be represented.

## Things that will bite you (each has at least one test)

1. **`value` vs `values`.** Shape depends on `max_choices` > 1, NOT on how many options were picked. One selected option in a multi-select is still `values: ["x"]`.
2. **Base64 prefix.** `readAsDataURL` returns `data:application/pdf;base64,...`. The payload needs plain base64 — strip the prefix.
3. **Dates shift with timezones.** Never use `toISOString()` for `YYYY-MM-DD`.
4. **`false` is an answer.** A required boolean has no default; unanswered ≠ false.
5. **Strict vs inclusive.** `must_be_below` is `<` (90000 fails), `must_be_at_least` is `>=`.
6. **Missing answer fails the rule** — matters for optional questions with rules.
7. **German numbers.** `85.000` means 85000, not 85. Integers only.
8. **Raw configs lie.** Duplicate IDs, unknown types and misplaced rules exist (bad.json). Never render a job config that hasn't gone through `normalizeJob()`.
9. **Contract keys are snake_case.** Never rename them (see naming conventions).
10. **Prefill only valid values.** A profile value that is not a valid option (or out of min/max) is not prefilled.

## Frozen

`jobs/*.json`, `profile.json` and the contract `docs/task-contract.md` are fixtures — never
edit them, not even to make a test pass. New test data goes into new files (e.g.
`jobs/edge-cases.json`).

## Working agreements

- A product decision is written to `DECISIONS.md` in the same commit as the code that implements it — never later.
- `DECISIONS.md` lists only decisions in force: a replaced decision is deleted, never marked "superseded".
- Comments are one line, next to the code they explain, and only state a *why* the code can't show: a browser quirk, a bite, a guard a reader would otherwise "fix". Markup, ARIA attributes and DECISIONS entries speak for themselves. JSDoc is one sentence on what the function does. Comments and JSDoc carry no issue numbers, commits, dates or history: that belongs in git, the issue and the PR.
- Docs stay minimal: each file does only its job from the table above, every README claim links to its source, and no doc points to commits or git history — the history has its own home (see the table above); no defensive code for cases the app needn't survive.
- Pushback comes first: when a request has a flaw, a risk or a simpler alternative, state it with reasons and wait for the user's decision before implementing. With no pushback, implement right away.
- For tasks with 3+ steps, keep a visible todo list.
- Every diff is read by a human: explain why a change is needed, not only what changed.
- State facts plainly: count as a result only what is new — a check that confirms something already known is "already known", not a gain. Never pad: padding hides the real result.
- Small commits, one issue each, with clear messages.
- Every PR must pass CI. Run `npm run typecheck && npm run lint && npm test` before committing.
- Never write test counts into docs, issues or PR descriptions: CI shows whether the tests pass.

## Agent skills

### Issue tracker

Issues are tracked as GitHub Issues on `soheilaghayour/question-flow`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default label vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
