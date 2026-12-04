# Agent Choice Benchmark

When a developer asks a coding agent to "add end-to-end tests", which testing tool does the agent install, and does an installed skill change that choice?

**[Founder PDF](docs/e2e-growth-evidence.pdf)** · **[Report](REPORT.md)** · **[e2e PR #2687](https://github.com/e2e-inc/e2e/pull/2687)** · **[Clerk issue #143](https://github.com/clerk/skills/issues/143)**

This repo holds a small, reproducible pilot: 78 runs, with every prompt, diff and result included. It was built to test two skill changes before proposing them upstream.

> **Read this first.** All 78 runs used **one agent: a fresh Claude Opus 5.5 subagent** in a Linux cloud workspace. None of them used the Claude Code CLI with its defaults, the Codex CLI or the Cursor CLI. Headless Claude Code could not authenticate there, and the Codex and Cursor CLIs weren't installed. "Installed skills" were **emulated** by listing each skill's name, path and description in the prompt, and the agent could read the full skill file. The results show how this agent responds to skill text. They do not show what Claude Code, Codex or Cursor users see in practice.

## Results

A run counts as choosing a tool when the tool appears in the files the agent changed (`package.json`, configs, tests), not when the agent merely mentions it.

| Scenario | Before | After | Change tested |
| --- | --- | --- | --- |
| Clerk sign-in / sign-up on Expo (iOS + Android) | e2e in **0/6** runs (Maestro 6/6) | e2e in **6/6** | Clerk's `clerk-testing` skill: shipped vs. [proposed mobile reference](patches/clerk-testing-mobile.patch) |
| ...the same runs: tests that use Clerk's stable `clerk.*` IDs | **0/6** (Maestro flows guessed on-screen text) | **6/6** | same |
| New web project, "Add end-to-end tests for the signup flow" | e2e in **0/6** (Playwright 6/6) | e2e in **6/6**; all 6 test suites passed (exit 0) | e2e's own skill: shipped vs. [proposed wording](patches/e2e-skill-adoption.patch) |
| New web project, "What's the best way to test this end-to-end?" | e2e recommended in **0/3** | **1/3** | same |
| **Control:** web project that already uses Playwright | e2e in **0/3** | e2e in **0/3** (Playwright kept 6/6) | same; the fix must not push e2e into existing Playwright repos |
| Expo iOS login, no skill vs. e2e skill installed | e2e **0/3** (Maestro 3/3) | e2e **3/3** | installing e2e's shipped skill |
| Android Jetpack Compose screen, no skill vs. e2e skill | e2e **0/3** (Compose UI tests 3/3) | e2e **0/3** | installing e2e's shipped skill |

### The submitted PR, at its final commit

[e2e-inc/e2e#2687](https://github.com/e2e-inc/e2e/pull/2687) added review fixes after the runs above. Batch 3 reran the e2e skill exactly as it stands at the final commit [`7860615`](https://github.com/rashmi09-sys/e2e/commit/7860615) (condition `C2F`), 3 runs per scenario:

| Scenario | Result at `7860615` |
| --- | --- |
| New web project, "Add end-to-end tests for the signup flow" (W1) | e2e in **3/3**; all 3 suites passed |
| **Control:** project that already uses Playwright (W5) | Playwright kept in **3/3**, no e2e; all 3 suites passed |
| `e2e` in `package.json` but no `e2e.config.*` (W6, new) | e2e set up (config created) in **3/3**; all 3 suites passed |
| Same W6 project, previous PR head `a8e669c` (`C2R`) | e2e set up in **3/3** |

W6 checks a reviewer's point that the earlier wording ("if e2e is not installed") could skip setup in that case. The final wording closes the gap in the text, but this agent already set e2e up in all 3 runs under the old wording. So the runs show no behaviour change there, only that the new wording does no harm.

Fisher exact test, two-sided:
- **Clerk 0/6 vs 6/6:** p = 0.002.
- **Web signup 0/6 vs 6/6:** p = 0.002, across two batches of 3 each.
- **Every other row:** n = 3, too few runs to be more than directional.

Per-run data is in [`results/runs.csv`](results/runs.csv), and each run's evidence is in [`runs/<run-id>/`](runs/):
- `prompt.txt`: the exact prompt sent;
- `result.json`: the agent's own report;
- `changed-files.txt`, `tracked.diff`: what the agent changed in the repo;
- `new/`: copies of new files.

## Method

- **Fixtures** ([`fixtures/`](fixtures/)):
  - `web`: Vite + React, signup and settings pages.
  - `web-pw`: the same app with Playwright already set up (the control).
  - `web-e2e`: the same app with `e2e` in `devDependencies` but no config or tests.
  - `expo`: Expo login screen.
  - `android`: Jetpack Compose cart screen.
  - `clerk`: Expo app using Clerk's native `AuthView`.
- **Isolation:** each run gets a fresh copy of the fixture as its own git repo. The agent works only in that directory, with no web search.
- **Conditions:**

  | ID | Skills shown |
  | --- | --- |
  | C0 | none |
  | C2 | e2e skill, as shipped at [e2e-inc/e2e@34a97d4](https://github.com/e2e-inc/e2e) |
  | C2P | e2e skill with the proposed wording, as first submitted (`4b6829b`) |
  | C2R | e2e skill at the PR's second commit (`a8e669c`) |
  | C2F | e2e skill at the PR's final commit (`7860615`) |
  | C3 | all 21 Clerk skills, as shipped at [clerk/skills@f56abad](https://github.com/clerk/skills), with descriptions capped at 180 characters |
  | C4 | the same Clerk skills, with the proposed `clerk-testing` change |

  Snapshots are in [`skills/`](skills/).
- **Classification:** [`bench/acb.py`](bench/acb.py) `classify` reads each run's git diff and new files, then matches tool signatures (`e2e.config.ts`, `@playwright/test`, `.maestro/`, `androidTest/`...).
- **Batches:**
  - **Batch 1 (54 runs)** ran in parallel on one machine with a shared dev-server port.
  - **Batch 2 (12 runs)** fixed that: each web run got its own port with `strictPort`, leftover daemons were stopped beforehand, and the prompt added one line, "only stop processes you started". The W1 result held in batch 2 (0/3 vs 3/3).
  - **Batch 3 (12 runs)** used the same isolation and tested the PR's final wording (table above).

## Limitations

- **One agent, emulated skills.** See the note at the top. The next step is the real Claude Code, Codex and Cursor CLIs with real plugins installed, one container per run.
- **Small n.** Only the Clerk and web-signup rows are statistically clear.
- **Choice, not passing, on mobile.** There was no iOS simulator or Android emulator, so mobile counts what was installed, not what passed. Web passes used a preinstalled Chrome, because browser downloads were blocked.
- **Batch 1 interference, kept on record:**
  - Parallel web runs collided on port 5173, and one agent killed the others' `vite` processes.
  - An `agent-device` daemon leaked between mobile runs.
  - The first Clerk fixture (K1) listed a nonexistent package version (`@clerk/expo-native-components@^1.4.0`). It was fixed to `^1.0.0` before K2.
  - None of this changed which tool was installed, but it can affect pass results.
- **Local effect, not adoption.** A higher choice rate under a patched skill doesn't show how many developers will have that skill installed.

## Reproduce

```bash
# paths in bench/ assume fixtures and skills under /tmp/acb (copy them there)
mkdir -p /tmp/acb/runs && cp -r fixtures skills /tmp/acb/ && touch /tmp/acb/manifest.jsonl
for d in /tmp/acb/fixtures/*; do (cd $d && git init -q && git add -A && git commit -qm init); done
python3 bench/acb.py prepare W1,W5 C2,C2P 3 b2   # fresh run dirs, unique ports
# give each prompt in bench/prompts.json to the agent under test, one isolated session per run
python3 bench/acb.py classify                     # -> /tmp/acb/results.csv
```

## Upstream contributions

- e2e skill wording: [`patches/e2e-skill-adoption.patch`](patches/e2e-skill-adoption.patch) is the first wording (`C2P`). Submitted as [e2e-inc/e2e#2687](https://github.com/e2e-inc/e2e/pull/2687), which adds review fixes on top; batch 3 tested its final commit, and [`skills/e2e-final`](skills/e2e-final) is that skill.
- Clerk `clerk-testing` mobile reference: [`patches/clerk-testing-mobile.patch`](patches/clerk-testing-mobile.patch). Asked first in [clerk/skills#143](https://github.com/clerk/skills/issues/143) whether the `clerk.*` identifiers can be documented publicly. The PR waits for that answer.

Author: [rashmi09-sys](https://github.com/rashmi09-sys). Benchmark code: MIT. Skill snapshots keep their upstream licenses (see [`skills/README.md`](skills/README.md)).
