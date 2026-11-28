---
name: check
description: Run the full quality gate (typecheck, lint, unit tests, e2e) and summarise failures with suggested fixes.
disable-model-invocation: true
---

Run these in order and keep going even if one fails:
1. `npm run typecheck`
2. `npm run lint`
3. `npm test`
4. `npm run e2e`

Then give a compact report:
- a ✅/❌ line per step
- for each failure: the file, the cause in one line, and the fix you'd make

Don't change any code unless Medha asks you to.
