# BandUp: product specification

BandUp is a practice coach for the IELTS General Training test. A learner submits a
letter (Writing Task 1), an essay (Writing Task 2) or a speaking transcript, gets
sentence-by-sentence feedback with an estimated band range, and practises exactly the
mistakes that feedback found.

For now BandUp does not call a model itself. It prepares a grading prompt, the learner
runs it in an AI chat assistant they already use, and pastes the reply back; BandUp
validates the reply, shows the feedback and updates the mistake log. Grading through a
model API is planned for later (see `docs/adr/0001-grade-through-pasted-replies.md`).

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

| Level        | Features                                                                                                                                                                                                                                                                                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MVP          | Writing Task 1 (letters) and Task 2 graded on the four criteria with a band range, from a copied prompt and a pasted reply · Feedback in the fixed format (section 3) · Mistakes extracted into the mistake log, or added by hand · Import of an existing mistake log · Sentence-correction exercises from the log · Vocabulary and collocation cards with spaced repetition |
| Should have  | Speaking from a pasted transcript, with scaffolds, graded the same way on fluency and coherence, lexical resource and grammar · Weekly progress statistics                                                                                                                                                                                                                   |
| Later        | Grading through a model API: streamed feedback, cost limits, evaluation runs · Audio recording and speech-to-text · Interview-question deck on the same scheduler · Open sign-up for many users · Passkeys, PWA, error monitoring if time allows                                                                                                                             |
| Out of scope | Copying Cambridge or ielts.org test material or the published band descriptors (prompts are entered or written by the user; the rubric is written in our own words) · Calling an estimate an official score · Automating a chat assistant's website · Background jobs and reminder emails · A separate Redis service                                                         |

## 3. MVP features and acceptance criteria

### Writing submission

- Task 1 letter types: formal, semi-formal, informal. Task 2 types: opinion, discuss both
  views, advantages and disadvantages, problem and solution, two-part question.
- The prompt is typed by the user or picked from their saved prompts.
- Live word count and an optional timer (20 minutes for Task 1, 40 for Task 2).
- **Done when:** a submission is stored before grading starts, so a grading failure never
  loses the text.

### Grading (copy and paste)

- Once a submission is saved, the Result page offers **Copy grading prompt**. The prompt
  comes from the versioned prompt builder in `@bandup/grading`: the rubric in our own
  words, the task type and prompt, the submission as delimited data, the list of rule
  keys and the JSON shape to return.
- The learner runs the prompt in an AI chat assistant of their choice and pastes the reply
  into BandUp. BandUp itself sends nothing to any AI service.
- The reply is parsed (code fences and text around the JSON are ignored) and validated with
  Zod against the schema in `@bandup/grading`.
- Four criteria: Task Achievement (Task 1) or Task Response (Task 2), Coherence and
  Cohesion, Lexical Resource, Grammatical Range and Accuracy. Each criterion gets a band
  range (for example 6.0–6.5); the overall range follows the usual half-band rounding of
  the criterion average.
- When the learner later gets a confirmed band (a teacher or a mock test), they can record
  it next to the grading; History shows the gap between estimate and confirmed band.
- **Done when:** an invalid or cut-off reply is never saved, the page says which part is
  wrong and offers a short repair prompt to copy; every grading records the prompt version
  and, when the learner enters it, the assistant used.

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
- Entries can also be added by hand, and an existing log can be imported.
- **Done when:** entries are filterable by status and category, show every occurrence, and
  the status can be changed by hand or moved forward by a later grading.

### Sentence practice

- The grading reply includes three new sentences on everyday and work topics for each
  mistake it finds; the learner can also write exercises by hand. The learner corrects a
  sentence and gets a right or wrong answer with the explanation. Answers are compared
  after normalising case, spacing and punctuation; a learner can mark a different answer
  as also correct.
- **Done when:** three correct answers in a row suggest moving the entry forward.

### Cards

- Cards are added by hand or from a grading's feedback (word or collocation, meaning,
  example). Reviews use four ratings.
- **Done when:** due dates match the tests of `@bandup/srs`. The algorithm (FSRS or SM-2)
  is chosen in an ADR.

### No model calls

- The app holds no model key and has no model SDK dependency until the API phase. Cost
  limits and usage tracking arrive with that phase, before its first call.

## 4. Screens

1. **Sign in:** magic link, allowlist of addresses.
2. **Today:** cards due, mistakes not reviewed, suggested exercise, "Write" action.
3. **Write:** task type, prompt, editor with word count and timer.
4. **Result:** copy grading prompt, paste reply, band ranges, sentence blocks, rule
   summary, mistakes added to the log, margin-of-error notice.
5. **History:** submissions and band ranges over time.
6. **Mistake log:** list with filters; detail with occurrences.
7. **Sentence practice.**
8. **Review** and **Decks.**
9. **Settings:** language (Vietnamese, English), theme (light, dark, system), data
   export.
10. _(Should have)_ **Speaking:** part, scaffold (main ideas, opening sentence, fill-in
    frame, three or four idea options), transcript, result.

## 5. Data model

PostgreSQL with Drizzle. Primary keys are `uuid`, times are `timestamptz`. Bands are stored
as integers in half steps (`band_x2`: 6.5 is 13). The API phase adds token, cost and
latency columns to `grading` and an `ai_usage` table; money is then stored as integer
micro-USD.

| Table                                                      | Main columns                                                                                                                                                              | Relations                                        |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `user`, `session`, `account`, `verification`, `rate_limit` | Managed by Better Auth                                                                                                                                                    |                                                  |
| `prompt`                                                   | `skill` enum, `task_type` enum, `title`, `body`, `created_at`                                                                                                             | `user_id` → user                                 |
| `submission`                                               | `text`, `word_count int`, `duration_s int?`, `input_mode` enum (typed, dictation), `created_at`                                                                           | → user, → prompt                                 |
| `grading`                                                  | `source` enum (pasted), `prompt_version`, `assistant text?`, `result jsonb`, `band_low_x2 smallint`, `band_high_x2 smallint`, `confirmed_band_x2 smallint?`, `created_at` | → submission (one to many: regrading is allowed) |
| `mistake`                                                  | `rule_key`, `category` enum, `example_wrong`, `example_right`, `explanation_vi`, `status` enum, `occurrences int`, `last_seen_at`                                         | → user; unique (`user_id`, `rule_key`)           |
| `mistake_event`                                            | `kind` enum (seen, correct_in_writing, correct_in_speaking, reviewed), `at`                                                                                               | → mistake, → grading (optional)                  |
| `exercise`                                                 | `source` enum (grading, manual), `question`, `answer`, `created_at`                                                                                                       | → mistake, → grading (optional)                  |
| `exercise_attempt`                                         | `given_answer`, `correct bool`, `created_at`                                                                                                                              | → exercise                                       |
| `card`                                                     | `deck` enum (vocabulary, collocation), `front`, `back`, `example`, `due_at`, scheduler state as integers, `created_at`                                                    | → user                                           |
| `review_log`                                               | `rating smallint`, `reviewed_at`, `elapsed_days int`, `scheduled_days int`                                                                                                | → card                                           |

## 6. Tech stack

Versions follow the `ductran-starter` template; no major upgrades.

| Area           | Choice                                                                                                                                                                                         | Reason                                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tooling        | Node 24, pnpm 12, Turborepo 2, TypeScript 6 strict                                                                                                                                             | Template defaults                                                                                                                                |
| Web            | Next.js 16 App Router, React 19                                                                                                                                                                | Server Components and Server Actions keep data access on the server                                                                              |
| Database       | PostgreSQL (Neon) with Drizzle; PGlite for tests, E2E and the demo                                                                                                                             | One schema and query layer on both engines                                                                                                       |
| Validation     | Zod 4                                                                                                                                                                                          | Pasted replies, forms and environment                                                                                                            |
| Auth           | Better Auth with magic links (Resend), database rate limits                                                                                                                                    | No passwords to store; limits survive serverless instances                                                                                       |
| UI             | Sen UI, Tailwind 4                                                                                                                                                                             | Shared, accessible component library                                                                                                             |
| Language model | None in the app for now: gradings are pasted replies from the learner's own AI chat assistant. Later: Anthropic Messages API through its official TypeScript SDK, called only from server code | No running cost while the product is proven; the reply schema and prompt builder stay the same when the API arrives (`LLM_MODEL`, `LLM_API_KEY`) |
| Tests          | Vitest, Testing Library, Playwright, axe                                                                                                                                                       | Same setup as the template                                                                                                                       |
| Hosting        | Vercel, functions next to the database region                                                                                                                                                  |                                                                                                                                                  |

## 7. Repository layout

```
apps/web                 Next.js app: screens, Server Actions, grading route (server-only)
packages/grading         Pure: result schema, mistake taxonomy, log merging, band rounding,
                         versioned prompt builder, reply parser, corrected-sentence rendering
packages/grading/fixtures  Hand-written replies used by unit and E2E tests
packages/srs             Pure: scheduler
packages/db              Drizzle schema, migrations, database factory (pg or PGlite), demo seed
packages/*-config        Shared ESLint, Prettier and TypeScript settings
```

Pure packages import neither React nor Next.js and keep coverage above 90%. There is no
model client yet; tests, E2E and the demo paste fixture replies. When the API phase adds
one, it lives in a single server-only module.

## 8. Phases

Budget: about 115 hours at 8 hours a week, including 20 hours of contingency.

| Phase         | Content                                                                                                                                                                          | Hours | Done when                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------ |
| P0 Foundation | Repository, `apps/web` on Sen UI (themes, Vietnamese and English), `packages/db`, magic-link sign-in with allowlist, CI (Verify and Browser), preview and production deployments | 10    | CI green, sign-in works in production                                                                                                |
| P1 Writing    | `@bandup/grading`, submission form with word count and timer, history, copy-prompt and paste-reply grading, sentence blocks, mistake log with manual entries, log import         | 26    | A pasted reply for each task type renders sentence blocks and updates the log; the paste flow is covered by E2E with fixture replies |
| P2 Practice   | Scheduler ADR, `@bandup/srs`, cards and review, exercises from the log, Today screen                                                                                             | 24    | Scheduler coverage above 90%, review flow covered by E2E                                                                             |
| P3 Speaking   | Transcript submission, fixed scaffold frames, speaking criteria in the grading prompt, "to check in speaking" status                                                             | 12    | Same feedback format as writing                                                                                                      |
| P4 Polish     | Statistics, public demo, optional passkeys or PWA, case study                                                                                                                    | 22    | axe clean on every screen, README verified on a fresh clone                                                                          |
| Later         | Grading through a model API: server-only client, streaming, cost limits, evaluation set                                                                                          |       | Decided in a new ADR                                                                                                                 |

## 9. Testing and quality

- Pure packages: Vitest with coverage above 90%.
- Database: tests on PGlite; every migration is tested over existing rows.
- Reply parsing: fixtures cover valid replies, invalid JSON, cut-off replies, unknown rule
  keys and replies wrapped in prose.
- E2E: Playwright with fixture replies; nothing calls a model. axe on every screen
  in light and dark themes and both languages; target WCAG 2.2 AA.
- Accuracy: confirmed bands recorded next to gradings show how far estimates are off; the
  prompt version is stored with each grading so changes can be compared.

## 10. Risks, legal and privacy

| Risk                            | Mitigation                                                                                                                                                                                                                                          |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inaccurate band estimates       | Ranges, confirmed bands next to estimates, visible margin-of-error notice                                                                                                                                                                           |
| Cost overrun                    | No model calls; the API phase adds per-user limits, a global cap and a provider spend limit before its first call                                                                                                                                   |
| Invalid or cut-off replies      | Zod validation, a clear message and a repair prompt; nothing is saved until the reply is valid                                                                                                                                                      |
| Prompt injection in submissions | Submissions sent as delimited data; the reply is validated by schema and rendered as text, never as HTML                                                                                                                                            |
| Copyright and trademarks        | Rubric in our own words; prompts entered by users; no test material; "IELTS" never in the product name; non-affiliation notice                                                                                                                      |
| Personal data                   | BandUp sends submissions nowhere; copying the prompt is the learner's action, and the page reminds them the assistant they use receives the text; submissions are never logged; fixtures in the repository are hand-written, never real submissions |
