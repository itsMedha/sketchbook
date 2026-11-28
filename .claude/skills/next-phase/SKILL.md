---
name: next-phase
description: Plan and build the next unfinished phase of the sketchbook flipbook from PLAN.md, then stop.
disable-model-invocation: true
argument-hint: [phase-number, optional]
---

Build one phase of the sketchbook flipbook.

1. Read `PROGRESS.md`. The target phase is $ARGUMENTS if given, otherwise the first phase that isn't ✅.
2. Read the matching phase in `PLAN.md` section 12, plus every section it depends on (types, state machine, feature specs).
3. Before writing any code, give Medha a short plan:
   - the files you'll create or change
   - the order you'll build things in
   - anything in the spec that's ambiguous, as questions
   Wait for her approval.
4. Build it in small steps. After each meaningful step, run `npm run typecheck` and the relevant tests.
5. When the phase's "Done when" criteria are met:
   - run `npm run typecheck && npm run lint && npm test`
   - for UI work, start the dev server and check desktop (1440px) and mobile (390px) widths
6. Mark the phase in `PROGRESS.md` (🟡 or ✅) and log any decisions that changed the spec.
7. Stop. Summarise:
   - what was built
   - what Medha should try by hand
   - known rough edges
   - a suggested commit message (`phase-N: ...`)

Don't start the next phase.
