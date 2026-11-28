# Findings Review UI

A concept redesign of a code-review **findings page**: the screen where an engineer reads what an automated reviewer found in a pull request, checks the evidence and decides what to do.

Built with **React, TypeScript, TanStack Router, TanStack Query and Tailwind CSS**, with Playwright browser tests on desktop and mobile.

The data is from a real automated review of [aurora-grove-festival#2](https://github.com/ishaqashraf/aurora-grove-festival/pull/2), rearranged. The findings and cited lines are real; the layout, severity scale and triage flow are the redesign. This is a personal concept project and is not affiliated with any product.

**Read the full critique with before/after screenshots: [CRITIQUE.md](CRITIQUE.md)**

## What changed, and why

| Problem in a typical findings page | What this does instead |
| --- | --- |
| The faulty line is hidden behind "show more lines" | The cited line is always on screen, outlined, with a numbered marker in the gutter |
| Three findings in one function repeat the same code block three times | The code is shown **once**, with markers 1, 2 and 3 on the exact lines |
| "2 serious findings and 1 warning" is plain text | A clickable summary list, sorted by severity, with line numbers |
| "Serious" vs "Warning" doesn't say which is worse or whether it blocks merge | An ordered scale (Critical, High, Medium, Low), a 4-step meter so it doesn't rely on colour, and a merge consequence ("Fix before merge") |
| The recommended fix is prose, collapsed | A suggested change shown as a diff, with Copy fix |
| Triage buttons with unclear meaning | Labelled choices with one-line explanations; Accept risk asks for a reason |
| No way to move between findings | Finding *n* of *m*, Previous/Next, and `j` / `k` (ignored while typing) |
| A clean run just says "No findings" | It says what was covered (files, lines, commit) and what wasn't (environment) |
| "Environment not checked" is a dead end | It explains why and offers the next step |
| A reply box that doesn't say where it goes | "Posts publicly on GitHub as @user" |

Loading, empty, error and not-found states are all designed. Try them from the footer (`?state=loading|empty|error`).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Playwright, desktop + mobile (uses your installed Chrome)
npm run build
```

## Tests

`tests/findings.spec.ts` covers the journeys that matter: severity order and merge impact, a single code block with a marker per faulty line, the fault line visible without expanding, `j`/`k` navigation (and not while typing), triage state, the public-reply notice, clean-run evidence, error retry, the not-found path, and no horizontal scroll on mobile.

Built by Ishaq Ashraf using Claude Code.
