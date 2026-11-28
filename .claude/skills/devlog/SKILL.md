---
name: devlog
description: Write an interview-ready devlog entry about the work just finished (decisions, tricky bugs, what was learned).
disable-model-invocation: true
argument-hint: [topic, optional]
---

Append an entry to `docs/DEVLOG.md` (create it if it's missing) about the work just finished: $ARGUMENTS

Look at the recent git history (`git log --oneline -15`, `git diff` of the latest work) and this session's context. Then write:

```
## YYYY-MM-DD: <short title>
**What I built:** 1–2 sentences.
**The interesting problem:** the hardest technical bit, explained so a frontend interviewer gets it in 30 seconds.
**How I solved it:** approach + the key code idea (a short snippet if it helps).
**Trade-off I chose:** what I didn't do and why.
**What I'd measure / improve next:** one line.
```

Write it in first person as Medha, plain and specific. No hype words. Keep it under 200 words.
