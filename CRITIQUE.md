# Proofline web console: a dashboard critique

Ishaq Ashraf · GitHub [@ishaqashraf](https://github.com/ishaqashraf) · 28 November 2026

**Review runs I completed**
- Clean run: https://proofline.sh/orgs/github/ishaqashraf/reviews/pr/aurora-grove-festival/1/runs/1
- Run with findings: https://proofline.sh/orgs/github/ishaqashraf/reviews/pr/aurora-grove-festival/2/runs/1

**Redesign prototype:** https://ishaqashraf.github.io/findings-review-ui/ ([code](https://github.com/ishaqashraf/findings-review-ui))

## What I tried to do

I signed up, installed the GitHub App on one repository and went through setup. Then I opened two real pull requests on a small project of mine:

1. **PR #1:** a keyboard accessibility fix. Proofline found nothing.
2. **PR #2:** a deep-link feature where I deliberately left two bugs: a DOM XSS (a URL fragment going into `insertAdjacentHTML`) and a crash (`act.day` when no artist matches). I wanted to see the findings and evidence screens, since the role owns them.

## What worked

- **The engine is good.** It caught both bugs I planted, plus a third real one I had not planted (`decodeURIComponent` throws on `#artist=%E0`).
- **The severity call was subtle and right.** It ranked the XSS lower than the crash, and the reason held up: the HTML is only inserted once the name matches an existing artist, so the payload would already have to be in the CMS data.
- **Finding titles are excellent.** Each is one sentence naming the function, the file and the failure.
- **The setup assistant names things.** When the first review finished, it named the PR and linked straight to it.
- **The run page is easy to place.** The breadcrumb (Reviews / repo / PR #2 / Run 1) and the run metadata (commit, duration) are clear.

So the quality is in the engine. Almost all the friction I hit is in how the console presents it.

## What I would prioritise, and why

### 1. Setup: "Skip" puts words in my mouth and loops (fix first)

![Skip sends "I'm not sure"](docs/img/01-skip-loop.png)

On "What should Proofline set up next?" I clicked **Skip**. The console posted a chat bubble saying **"I'm not sure"** as if I had typed it, then asked the same question again. Its text said "select *Nothing else for now*", but no such option was on the card, so the only way out was the Skip that had just failed.

**Why first:** it's a correctness bug, not a matter of taste. It also happens in a new user's first few minutes, and it costs trust: the product said something on my behalf that I didn't say.

**How I'd approach it:**
- Make Skip, Continue and option picks deterministic UI actions that advance the step, never messages sent to the model.
- Render the options the assistant mentions from the same structured list the card renders, so the text can't offer an option the card doesn't have.
- Add a browser test: Skip on each setup step advances exactly once, and no user message is created.

Two smaller setup issues, fixed in the same pass:
- **Repo chosen twice.** I picked the repository in the GitHub install, then was asked "Which repositories should Proofline review?" again. Those are two different things (access vs. which PRs to review first), but nothing says so. With one repo granted, preselect it and say so.
- **Wrong controls.** "Repo" vs "Not now" is an either/or choice but used checkboxes, the next step used radios, and Skip also sits top-right.

### 2. The findings page doesn't show the evidence it's about (core of the role)

![Current findings overview](docs/img/02-findings-current.png)

- **The bug isn't in the snippet.** Finding 1 is about `act.day` on line 691, but its snippet stops at line 690; the bug is behind "Show all cited lines". Same for finding 3 and `insertAdjacentHTML`. For a product whose promise is evidence, the evidence on screen leaves out the bug.
- **The same code three times.** All three findings are in one function, so the page shows a near-identical block three times and pushes finding 3 below the fold.
- **No summary list.** "2 serious findings and 1 warning to address" is plain text, with no list to jump from.
- **Clean runs give no evidence either.** A clean run says only "No findings". It doesn't say what was read, so a clean result is hard to trust.
- **"Environment: Not checked" is a dead end.** It gives no reason and no next step, at exactly the point where connecting an environment is most compelling.
- **Odd emphasis.** The heaviest button on the page is **Rerun review**, which is the action you least need.

**How I'd approach it** (built in the prototype):
- Show the code **once** per location, with numbered markers in the gutter on the exact faulty lines.
- Add a clickable summary list, sorted by severity, with line numbers.
- Always keep the fault line on screen.
- Make a clean run state its scope (files, lines, commit), say what wasn't checked, and offer the next step.

![Redesign: one code view, markers on the faulty lines](docs/img/04-findings-redesign.png)

### 3. Severity labels don't say what matters

"Serious" and "Warning" come from different vocabularies. A new user can't tell the order, the other levels, or whether a Warning blocks merge.

I'd use an ordered scale engineers already know (Critical, High, Medium, Low), shown as a 4-step meter so it doesn't rely on colour, each with its consequence: "Fix before merge", "Fix soon, does not block".

### 4. Finding detail: from reading to acting

![Current finding detail](docs/img/03-finding-detail-current.png)

The detail page is close. The diff with context, Impact and Recommended action open by default, and the triage verbs are all right. What slows triage:
- **The fault line barely stands out.** Line 691 has no marker; the cited range is a faint tint on an already-green diff.
- **Severity comes too late.** It sits under 20 lines of code instead of next to the title.
- **The fix is prose only.** "Return early when the lookup finds no artist" could be a two-line suggested patch with Copy.
- **No finding-to-finding navigation.** There's no "1 of 3", no Previous/Next, no keyboard shortcut.
- **Triage choices aren't explained.** Confirm vs Mark fixed vs Accept risk vs Dismiss is explained only behind a "?", and the finding's current status isn't shown.
- **The reply box doesn't say it's public.** It should say "Posts publicly on GitHub as @user".

![Redesign: finding detail](docs/img/05-finding-detail-redesign.png)

### Smaller things I noticed

- "No organizations yet" is confusing for someone with only a personal GitHub account.
- "Review how installation works" looks like a link but isn't one.
- A "Use in Codex" promo appears during onboarding.
- "Other sources" on every finding is unexplained.
- In setup, the question sits in a chat composer pinned to the bottom of the screen, with a large empty gap above it. There's no setup checklist showing what's done and what's left.

## How I'd ship it

1. **Week 1:** the Skip loop and deterministic setup actions, with browser tests. It's small, it's a bug, and it protects activation.
2. **Then:** the findings overview (single code view, markers, summary list, clean-run scope). This is the screen people return to most.
3. **Then:** the severity scale and the finding detail improvements (suggested patch, navigation, triage meanings).

Each lands behind a flag. I'd measure:
- how often a new user opens their first review,
- Skip-loop occurrences (should be zero),
- time from opening a run to triaging every finding,
- how often "Show all cited lines" gets clicked (should drop to near zero once the fault line is always visible).

## About the prototype

[findings-review-ui](https://github.com/ishaqashraf/findings-review-ui) is written in your console's stack: React, TypeScript, TanStack Router and Query, and Tailwind. It uses the real data from my PR #2 run.

- **States:** loading, empty, error (with retry) and not-found are all designed.
- **Tests:** 12 Playwright tests, run on desktop and mobile in CI. They cover the journeys above, including that `j`/`k` don't fire while you're typing and that the page never scrolls sideways on a phone.
- **How it was built:** using Claude Code.

Candid as asked. I enjoyed using Proofline, and the engine made me want to fix the screens around it.
