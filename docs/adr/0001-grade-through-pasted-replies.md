# 1. Grade through pasted replies before using a model API

- Status: accepted
- Date: 2026-11-29

## Context

Grading is BandUp's main feature: band ranges, sentence-by-sentence feedback and the
mistakes that feed the log and the exercises. The original plan called a model API from
the server. No provider offers that API for free; even an inexpensive model costs a few
tenths of a cent per essay, and the API phase also needs cost limits, usage tracking and
an evaluation set before its first call.

The only learner today already pays for an AI chat assistant, which can grade an essay
when given the right prompt.

## Decision

BandUp builds the grading prompt and the learner runs it in their own chat assistant,
then pastes the reply back. The app parses the reply, validates it with the Zod schema of
`@bandup/grading` and saves it only when it is valid.

- The prompt builder, the reply schema, the mistake taxonomy and the rendering model are
  the same ones an API client would use.
- The app holds no model key, has no model SDK dependency and sends submissions nowhere.
- Copying and pasting is always done by the learner; BandUp never automates a chat
  assistant's website.

## Consequences

- No running cost and no key to protect; CI, E2E and the demo work with fixture replies.
- Each grading takes the learner about a minute of copying and pasting, and feedback
  appears all at once instead of streaming.
- Replies can be malformed or cut off. The page names the invalid part and offers a short
  repair prompt; the prompt version is stored with every grading.
- Accuracy is tracked by recording confirmed bands next to estimates instead of an
  evaluation run.
- Moving to an API later replaces the copy and paste step with a server-only client and
  adds streaming, cost limits and an evaluation set, decided in a new ADR.

## Alternatives considered

- **Model API now:** best experience, but a running cost and more work before the first
  grading.
- **A provider's free tier:** tight rate limits, terms that may allow training on the
  submitted text, and a provider chosen for price rather than quality.
- **No AI:** the learner writes every correction by hand; the log and the cards still
  work, but there is no feedback before the mock test.
