# WORKFLOW.md: building the sketchbook flipbook with Claude

How to use the whole Claude toolkit for this project, not only chat.

---

## 1. Which Claude for which job

| Job | Where | Why |
|---|---|---|
| Ideas, design decisions, "does this feel right?", reviewing screenshots | **Claude chat** (claude.ai / desktop / phone) | Thinking out loud. Has memory of your project and the inspo |
| Trying out a feel before building it (e.g. a 1-file prototype of the band snap or a flip easing) | **Chat → artifact** (an HTML page) | 5-minute experiments you can open on your phone and share |
| Cover mockup, OG preview image, README banner | **Chat → Design artifact** | Visual work you'll tweak and export as PNG |
| Writing and changing the actual code | **Claude Code** (desktop app's Code tab, terminal, or VS Code) | Reads the repo, runs commands and tests, edits files, commits |
| Reviewing PRs / fixing small issues from your phone | **Claude Code GitHub Action** (`@claude` in a PR or issue) | Optional, set up in Phase 7 |

**Rule of thumb:** decide in chat, build in Claude Code, and write decisions into `PROGRESS.md`, so both sides stay in sync.

---

## 2. The project folder

```
sketchbook/
├─ CLAUDE.md                 ← project memory: loaded automatically every Claude Code session
├─ PLAN.md                   ← the full spec (what to build)
├─ PROGRESS.md               ← where we are + decisions log (Claude updates it every phase)
├─ WORKFLOW.md               ← this file
├─ docs/DEVLOG.md            ← interview-ready notes, written by /devlog
└─ .claude/
   ├─ settings.json          ← permissions + hooks (committed)
   ├─ settings.local.json    ← your personal overrides (NOT committed: add to .gitignore)
   ├─ skills/                ← your own slash commands
   │  ├─ next-phase/SKILL.md     /next-phase  → plan + build the next phase, then stop
   │  ├─ add-page/SKILL.md       /add-page    → add a new scan with notes and label
   │  ├─ check/SKILL.md          /check       → typecheck + lint + tests + e2e report
   │  └─ devlog/SKILL.md         /devlog      → write an interview-ready devlog entry
   └─ agents/                ← subagents with their own focused job
      ├─ motion-reviewer.md      reviews animation code for jank and feel
      └─ a11y-reviewer.md        reviews accessibility
```

What each piece does:
- **CLAUDE.md:** standing rules ("never touch `content/raw/`", "one phase at a time"). Claude reads it at the start of every session, so you never repeat yourself.
- **Skills** (`.claude/skills/<name>/SKILL.md`): reusable prompts you trigger with `/name`. They're set to `disable-model-invocation: true`, so they only run when *you* type them.
- **Subagents** (`.claude/agents/*.md`): specialists that run in their own context and report back. They're read-only reviewers here, so they can't break anything.
  Use them with: *"Use the motion-reviewer subagent to review my Book/ changes"*, or type `@` and pick one.
- **Hooks** (in `settings.json`): automatic actions. Here, Prettier runs on every file Claude edits, so formatting never needs a prompt.
  Needs `jq` installed (`brew install jq` / `winget install jqlang.jq` / `apt install jq`).
- **Permissions** (in `settings.json`): `npm run …`, tests and read-only git commands run without asking every time. Editing your raw scans is blocked outright.

---

## 3. Plugins: what to install and why

Plugins bundle skills, agents, hooks and MCP servers. Anthropic's official marketplace (`claude-plugins-official`) is added automatically.

**Browse:** type `/plugin` in Claude Code (Discover tab), or in the desktop app click **+ → Plugins → Add plugin**, or go to claude.com/marketplace.

Install these at **project scope**, so they're recorded in this repo's settings:

| Plugin | Install | Use it for |
|---|---|---|
| `commit-commands` | `/plugin install commit-commands@claude-plugins-official` | Committing, pushing, and opening PRs after each phase |
| `code-review` | `/plugin install code-review@claude-plugins-official` | A second-opinion review before you merge a phase |
| `feature-dev` | `/plugin install feature-dev@claude-plugins-official` | Structured explore → plan → build flow for the bigger phases (2, 3, 5) |
| TypeScript language server | search "typescript" in `/plugin` Discover | Lets Claude jump to definitions and see type errors like your editor does |
| Frontend design / browser testing | search "frontend" and "playwright" in Discover | Design guidance and letting Claude drive a real browser to check the UI |

**Keep it lean.** Each plugin adds context to every message. The details pane shows the cost (and `claude plugin details <name>` in your shell). Uninstall anything you don't use. Read what a plugin installs before adding it, especially from non-official marketplaces.

Later, once the project is done, you can bundle your own `.claude/skills` + `agents` + hooks into a **plugin of your own** to reuse on future projects (`/plugin` docs → "Create plugins").

---

## 4. One-time setup (about 30 minutes)

1. Create the GitHub repo `itsMedha/sketchbook` (public, with a README) and clone it.
2. Copy everything from this starter kit into the repo root. Add `.claude/settings.local.json` to `.gitignore`.
3. Install `jq` (for the format hook).
4. Open the folder in Claude Code (desktop app → Code tab → choose folder, or run `claude` in the folder).
5. Install the plugins from section 3.
6. Type `/` and check that `/next-phase`, `/add-page`, `/check` and `/devlog` appear.
7. First commit: `chore: project setup with PLAN and Claude config`.
8. On GitHub: Settings → Pages → Source: **GitHub Actions** (the deploy workflow comes in Phase 0).

---

## 5. The loop for every phase

```
New session (or /clear)
   ↓
/next-phase                 → Claude reads PROGRESS + PLAN, shows a plan, asks questions
   ↓  (you answer and approve; for big phases, switch to plan mode first with Shift+Tab)
Claude builds in small steps → hook auto-formats, tests run as it goes
   ↓
You try it by hand in the browser  ← the most important step; your eye for feel matters
   ↓  (send screenshots or screen recordings of anything that feels off)
"Use the motion-reviewer subagent on this phase"   (phases 2–4)
"Use the a11y-reviewer subagent on this phase"     (phases 5–7)
   ↓
/check                      → full quality gate
   ↓
/commit-commands:commit (or commit yourself) → push → GitHub Action deploys → check the live link
   ↓
/devlog                     → 200-word interview note
   ↓
/clear                      → fresh context for the next phase
```

**Habits that make Claude Code much better:**
- **One phase per session.** Long sessions drift. `/clear` between phases. `PROGRESS.md` carries the memory, not the chat.
- **Plan before code** on anything over about 30 minutes of work. Correcting a plan is cheaper than correcting code.
- **Show, don't describe.** Paste a screenshot or screen recording: "the page flashes white at 120° here".
- **Be specific about feel.** "Spring back feels floaty, make it snappier" works better than "improve the animation".
- **Undo freely.** If a direction goes wrong, use `/rewind` (Esc twice) to go back to a checkpoint, or `git restore`. Don't argue with a bad branch, restart it.
- **Try two versions in parallel** with git worktrees, e.g. two band-snap styles. Ask: *"Create a worktree and try a version where the band curls instead of flying off"*. Keep the better one.
- **Commit after every green step**, not just every phase. Small commits are easy to revert.

---

## 6. Where chat and artifacts still help

- **Before Phase 2:** ask in chat for a tiny HTML artifact with a single 3D page flip and sliders for easing and duration. Play with it on your laptop and phone, pick numbers, and put them into `tokens.css`.
- **Before Phase 3:** do the same for the elastic band drag threshold and spring.
- **Cover / OG image:** make it in chat as a Design artifact, export a PNG, and drop it in `public/`.
- **Writing the notes:** paste 5 page photos into chat and draft the drawing / learned / redo lines together. Then use `/add-page` in Claude Code.
- **When stuck:** paste the error and the relevant code into chat for a second opinion, outside the coding session's context.

---

## 7. Suggested timeline (evenings and weekends)

| When | What |
|---|---|
| Weekend 1 | Setup (section 4) · Phase 0 · Phase 1 · start photographing pages |
| Week 1 evenings | Flip prototype in an artifact → Phase 2 (the big one, give it room) |
| Weekend 2 | Phase 3 (cover + band) · Phase 4 (margins) |
| Week 2 evenings | Phase 5 (routing, grid, lightbox, sound) · write notes for your pages |
| Weekend 3 | Phase 6 (mobile + a11y) · test on your phone and a friend's phone |
| Week 3 | Phase 7: real scans, Lighthouse, README + demo GIF, launch 🎉 |

---

## 8. Making it count for your frontend job search

- `/devlog` after every phase gives you ready-made answers to "tell me about a hard technical problem".
  Good stories here: 3D z-ordering during flips, drag physics with velocity commit, image loading budgets, reduced-motion design.
- README: demo GIF at the top, a "How the flip works" section with a diagram, and Lighthouse scores.
- Pin the repo on GitHub, link it from your portfolio and your Instahyre resume, and put the live link in the resume's projects section.
- Keep PRs per phase with clear descriptions. Reviewers clicking through the repo will see clean engineering habits.
