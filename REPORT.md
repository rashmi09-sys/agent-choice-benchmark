# Getting coding agents to choose e2e

December 2026 · [rashmi09-sys](https://github.com/rashmi09-sys) · source data and every run: [this repo](README.md)

**Question:** when a developer asks a coding agent to "add end-to-end tests", does it install e2e, and does better skill text change that?

> **One agent only.** All 78 runs used **Claude Opus 5.5 subagents**, with installed skills emulated by listing them in the prompt. **No run used the Claude Code, Codex or Cursor CLIs.** Read these as signals for one agent, not as adoption data.

## Results

![How often the agent installed e2e, before and after the skill change](results/chart.png)

*Source: [`results/runs.csv`](results/runs.csv), batches 1–2 (66 runs). One agent: Claude Opus 5.5 subagents.*

In both scenarios with 6 runs a side, the agent went from never installing e2e to always installing it (Fisher exact, p = 0.002 each). In the web case, all six e2e suites passed. The control is the guardrail: in a repo already on Playwright, the new wording left Playwright in place. Rows with 3 runs a side are directional only. "Installed" means e2e appears in the files the agent changed, not just in its reply.

### The submitted PR, at its final commit

After review fixes, the PR's final skill text (`7860615`) was rerun, 3 runs per scenario:

| Scenario | Result at `7860615` |
| --- | --- |
| New web app: "add end-to-end tests" | e2e in **3/3**, all suites passed |
| Control: repo already on Playwright | Playwright kept in **3/3**, no e2e added |
| e2e in `package.json` but no config (new) | e2e set up in **3/3** |

The no-config case also went to setup in 3/3 runs on the PR's previous commit, so that fix tightens the wording rather than changing what this agent did. Per-run evidence: [`runs/`](runs/), batch `b3`.

## Contributions

| What | Where | Status |
| --- | --- | --- |
| Agent Choice Benchmark: fixtures, prompts, all 78 runs with diffs | [rashmi09-sys/agent-choice-benchmark](https://github.com/rashmi09-sys/agent-choice-benchmark) | Public |
| e2e skill: set up e2e when a project has no end-to-end runner | [e2e-inc/e2e#2687](https://github.com/e2e-inc/e2e/pull/2687) | Open; awaiting maintainer CI approval and review |
| Clerk: can the `clerk.*` test identifiers be documented publicly? | [clerk/skills#143](https://github.com/clerk/skills/issues/143) | Open; awaiting Clerk's answer |
| Clerk `clerk-testing` mobile reference (iOS, Android, Expo with e2e) | [Patch in the benchmark repo](https://github.com/rashmi09-sys/agent-choice-benchmark/tree/main/patches) | Held until Clerk answers the issue |

## Limitations

- **One agent, emulated skills.** Claude Code, Codex and Cursor may choose differently.
- **Small n.** Only the two 6-run rows are statistically clear.
- **Mobile measures choice, not passing.** No simulator or emulator was available.
- **The final PR commit has 3 runs per scenario.** Enough to catch a regression, not to measure an effect.

## First 48 hours

| When | Do | Done when |
| --- | --- | --- |
| Hours 0–4 | Get the e2e skill PR green: CI, review bots, threads, `/ready` | Labelled Ready for Human Review |
| Hours 0–4 | Open the Clerk issue on the `clerk.*` identifiers | Issue filed; maintainer pinged once, politely |
| Hours 4–16 | Rerun W1 and W5 on the real CLIs: Claude Code with the e2e plugin, Codex, Cursor; one container per run, n = 10 | Choice rate per CLI, before vs after, in the repo |
| Hours 16–24 | Rerun the review-fix wording, plus a new case: user names e2e in a Playwright repo | Shows whether the fix holds |
| Hours 24–36 | If Clerk says yes: open the `clerk-testing` mobile PR with the Clerk-side runs | PR open with evidence |
| Hours 36–48 | Publish updated results; add a CI job that reruns the benchmark when `skills/e2e` changes | Regressions in agent choice get caught before release |
