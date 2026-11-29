# BandUp: product specification

BandUp is a practice coach for the IELTS General Training test. A learner submits a
letter (Writing Task 1), an essay (Writing Task 2) or a speaking transcript, gets
sentence-by-sentence feedback with an estimated band range, and practises exactly the
mistakes that feedback found.

BandUp is not affiliated with IELTS, the British Council, IDP or Cambridge. Band
estimates come from a language model and have a margin of error; they are never an
official score.

This document is the source of truth for scope. Architecture decisions live in
`docs/adr/`, progress in `PROGRESS.md`.

## 1. Goals and users

- **Primary user:** one self-studying adult preparing for General Training, target band
  7.0, about seven hours a week across all four skills.
- **Secondary:** visitors of the public demo, which runs on fictional data.
- **Problem:** generic feedback does not say which sentence is wrong, why, or how to stop
  repeating the mistake. BandUp keeps a log of each learner's mistakes and builds the next
  exercise from it.

| Screen            | Question it answers                                           |
| ----------------- | ------------------------------------------------------------- |
| Today             | What should I practise now?                                   |
| Write / Result    | Roughly what band is this, which sentences are wrong and why? |
| Mistake log       | Which mistakes do I keep making, and which have I fixed?      |
| Sentence practice | Have I really stopped making this mistake?                    |
| Review            | Which words and collocations are due today?                   |

## 2. Scope

| Level        | Features                                                                                                                                                                                                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MVP          | Writing Task 1 (letters) and Task 2 graded on the four criteria with a band range · Feedback in the fixed format (section 3) · Mistakes extracted into the mistake log · Sentence-correction exercises generated from the log · Vocabulary and collocation cards with spaced repetition |
| Should have  | Speaking from a pasted transcript, with scaffolds, graded on fluency and coherence, lexical resource and grammar · Weekly progress statistics · Import of an existing mistake log                                                                                                       |
| Later        | Audio recording and speech-to-text · Interview-question deck on the same scheduler · Open sign-up for many users · Passkeys, PWA, error monitoring if time allows                                                                                                                       |
| Out of scope | Copying Cambridge or ielts.org test material or the published band descriptors (prompts are entered or written by the user; the rubric is written in our own words) · Calling an estimate an official score · Background jobs and reminder emails · A separate Redis service            |

## 3. MVP features and acceptance criteria

### Writing submission

- Task 1 letter types: formal, semi-formal, informal. Task 2 types: opinion, discuss both
  views, advantages and disadvantages, problem and solution, two-part question.
- The prompt is typed by the user or picked from their saved prompts.
- Live word count and an optional timer (20 minutes for Task 1, 40 for Task 2).
- **Done when:** a submission is stored before grading starts, so a grading failure never
  loses the text.

### Grading

- Four criteria: Task Achievement (Task 1) or Task Response (Task 2), Coherence and
  Cohesion, Lexical Resource, Grammatical Range and Accuracy. Each criterion gets a band
  range (for example 6.0–6.5); the overall range follows the usual half-band rounding of
  the criterion average.
- The model returns structured JSON, validated with Zod against the schema in
  `@bandup/grading`. Feedback streams to the page as sentences are graded.
- **Done when:** the first sentence block appears within 10 seconds; invalid or truncated
  output is retried once, then shown as a clear error with a "grade again" action; every
  grading records the prompt version, model, token counts, cost and latency.

### Feedback format

Each sentence is its own block, never a dense table:

1. **Prompt:** the sentence of the task it answers, when relevant.
2. **You wrote:** the original sentence.
3. **Correct version:** with the changed parts in bold.
4. **Why:** a short explanation in Vietnamese: why it is wrong or right and how to spot
   the pattern.

The page ends with a short summary of the rules involved, each with an example.

- **Done when:** a unit test proves that the bold segments, joined with the unchanged
  ones, reproduce the corrected sentence exactly.

### Mistake log

- Each mistake has a `rule_key` from a fixed taxonomy in `@bandup/grading`, so the same
  mistake in two essays becomes one entry seen twice.
- Status: not reviewed → correct in writing → to check in speaking.
- **Done when:** entries are filterable by status and category, show every occurrence, and
  the status can be changed by hand or moved forward by a later grading.

### Sentence practice

- From a log entry, generate three new sentences on everyday and work topics that contain
  the same mistake; the learner corrects them and gets a right or wrong answer with the
  explanation.
- **Done when:** three correct answers in a row suggest moving the entry forward.

### Cards

- Cards are added by hand or from a grading's feedback (word or collocation, meaning,
  example). Reviews use four ratings.
- **Done when:** due dates match the tests of `@bandup/srs`. The algorithm (FSRS or SM-2)
  is chosen in an ADR.

### Cost and limits

- A daily request and cost limit per user, a global monthly cap from the environment, and
  the usage shown in Settings.
- **Done when:** a request over the limit is refused politely without calling the model,
  and the demo never calls the model.

## 4. Screens

1. **Sign in:** magic link, allowlist of addresses.
2. **Today:** cards due, mistakes not reviewed, suggested exercise, "Write" action.
3. **Write:** task type, prompt, editor with word count and timer.
4. **Result:** band ranges, sentence blocks, rule summary, mistakes added to the log,
   margin-of-error notice.
5. **History:** submissions and band ranges over time.
6. **Mistake log:** list with filters; detail with occurrences.
7. **Sentence practice.**
8. **Review** and **Decks.**
9. **Settings:** language (Vietnamese, English), theme (light, dark, system), AI usage,
   data export.
10. _(Should have)_ **Speaking:** part, scaffold (main ideas, opening sentence, fill-in
    frame, three or four idea options), transcript, result.

## 5. Data model

PostgreSQL with Drizzle. Primary keys are `uuid`, times are `timestamptz`. Bands are stored
as integers in half steps (`band_x2`: 6.5 is 13). Money is stored as integer micro-USD.

| Table                                                      | Main columns                                                                                                                                                                                             | Relations                                        |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `user`, `session`, `account`, `verification`, `rate_limit` | Managed by Better Auth                                                                                                                                                                                   |                                                  |
| `prompt`                                                   | `skill` enum, `task_type` enum, `title`, `body`, `created_at`                                                                                                                                            | `user_id` → user                                 |
| `submission`                                               | `text`, `word_count int`, `duration_s int?`, `input_mode` enum (typed, dictation), `created_at`                                                                                                          | → user, → prompt                                 |
| `grading`                                                  | `status` enum, `prompt_version`, `model`, `result jsonb`, `band_low_x2 smallint`, `band_high_x2 smallint`, `input_tokens int`, `output_tokens int`, `cost_micro_usd int`, `latency_ms int`, `created_at` | → submission (one to many: regrading is allowed) |
| `mistake`                                                  | `rule_key`, `category` enum, `example_wrong`, `example_right`, `explanation_vi`, `status` enum, `occurrences int`, `last_seen_at`                                                                        | → user; unique (`user_id`, `rule_key`)           |
| `mistake_event`                                            | `kind` enum (seen, correct_in_writing, correct_in_speaking, reviewed), `at`                                                                                                                              | → mistake, → grading (optional)                  |
| `exercise`                                                 | `kind` enum, `question`, `answer`, `created_at`                                                                                                                                                          | → mistake                                        |
| `exercise_attempt`                                         | `given_answer`, `correct bool`, `created_at`                                                                                                                                                             | → exercise                                       |
| `card`                                                     | `deck` enum (vocabulary, collocation), `front`, `back`, `example`, `due_at`, scheduler state as integers, `created_at`                                                                                   | → user                                           |
| `review_log`                                               | `rating smallint`, `reviewed_at`, `elapsed_days int`, `scheduled_days int`                                                                                                                               | → card                                           |
| `ai_usage`                                                 | primary key (`user_id`, `day date`), `requests int`, `cost_micro_usd int`                                                                                                                                | → user                                           |

## 6. Tech stack

Versions follow the `ductran-starter` template; no major upgrades.

| Area           | Choice                                                                                   | Reason                                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Tooling        | Node 24, pnpm 12, Turborepo 2, TypeScript 6 strict                                       | Template defaults                                                                                                      |
| Web            | Next.js 16 App Router, React 19                                                          | Server Components and Server Actions keep the model key on the server                                                  |
| Database       | PostgreSQL (Neon) with Drizzle; PGlite for tests, E2E and the demo                       | One schema and query layer on both engines                                                                             |
| Validation     | Zod 4                                                                                    | Model output, forms and environment                                                                                    |
| Auth           | Better Auth with magic links (Resend), database rate limits                              | No passwords to store; limits survive serverless instances                                                             |
| UI             | Sen UI, Tailwind 4                                                                       | Shared, accessible component library                                                                                   |
| Language model | Anthropic Messages API through its official TypeScript SDK, called only from server code | Structured output, streaming and prompt caching; model and key from environment variables (`LLM_MODEL`, `LLM_API_KEY`) |
| Tests          | Vitest, Testing Library, Playwright, axe                                                 | Same setup as the template                                                                                             |
| Hosting        | Vercel, functions next to the database region                                            |                                                                                                                        |

## 7. Repository layout

```
apps/web                 Next.js app: screens, Server Actions, grading route (server-only)
packages/grading         Pure: result schema, mistake taxonomy, log merging, band rounding,
                         versioned prompt builder, corrected-sentence rendering model
packages/grading/eval    Hand-written sample answers with expected results; run by hand
packages/srs             Pure: scheduler
packages/db              Drizzle schema, migrations, database factory (pg or PGlite), demo seed
packages/*-config        Shared ESLint, Prettier and TypeScript settings
```

Pure packages import neither React nor Next.js and keep coverage above 90%. The model
client lives in one server-only module; tests, E2E and the demo replace it with a fake
grader that reads fixtures.

## 8. Phases

Budget: about 120 hours at 8 hours a week, including 20 hours of contingency.

| Phase         | Content                                                                                                                                                                          | Hours | Done when                                                                               |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------------------------------------------------------------- |
| P0 Foundation | Repository, `apps/web` on Sen UI (themes, Vietnamese and English), `packages/db`, magic-link sign-in with allowlist, CI (Verify and Browser), preview and production deployments | 10    | CI green, sign-in works in production                                                   |
| P1 Writing    | `@bandup/grading`, submission form, streamed grading, sentence blocks, mistake log, cost limits, evaluation set of about eight answers                                           | 28    | Evaluation: estimate within 0.5 band of the confirmed result on at least 6 of 8 answers |
| P2 Practice   | Scheduler ADR, `@bandup/srs`, cards and review, exercises from the log, Today screen                                                                                             | 24    | Scheduler coverage above 90%, review flow covered by E2E                                |
| P3 Speaking   | Transcript submission, scaffolds, speaking criteria, "to check in speaking" status                                                                                               | 16    | Same feedback format as writing                                                         |
| P4 Polish     | Log import, statistics, public demo, optional passkeys or PWA, case study                                                                                                        | 22    | axe clean on every screen, README verified on a fresh clone                             |

## 9. Testing and quality

- Pure packages: Vitest with coverage above 90%.
- Database: tests on PGlite; every migration is tested over existing rows.
- Server code: a fake model client with recorded responses covers invalid JSON, truncated
  output, refusals and limit errors.
- E2E: Playwright with the fake grader; CI never calls the real model. axe on every screen
  in light and dark themes and both languages; target WCAG 2.2 AA.
- Evaluation: `pnpm eval` reruns the sample answers whenever the prompt or model changes
  and records prompt version, model and cost.

## 10. Risks, legal and privacy

| Risk                            | Mitigation                                                                                                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inaccurate band estimates       | Ranges, evaluation set, visible margin-of-error notice                                                                                                                       |
| Cost overrun                    | Per-user daily limits, global cap, provider spend limit; the demo never calls the model                                                                                      |
| Invalid or truncated output     | Structured output, Zod validation, one retry                                                                                                                                 |
| Prompt injection in submissions | Submissions sent as delimited data, output constrained by schema, no tools given to the model                                                                                |
| Copyright and trademarks        | Rubric in our own words; prompts entered by users; no test material; "IELTS" never in the product name; non-affiliation notice                                               |
| Personal data                   | Submissions are never logged; learners are reminded not to include confidential work details; evaluation fixtures in the repository are hand-written, never real submissions |
