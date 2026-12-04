# Getting Coding Agents to Choose e2e

**78 experiments. Two growth fixes. My first 30 days.**

Independent candidate research by [rashmi09-sys](https://github.com/rashmi09-sys) for the e2e Growth role · December 2026 · not an official e2e document

[Founder PDF](docs/e2e-growth-evidence.pdf) · [e2e PR #2687](https://github.com/e2e-inc/e2e/pull/2687) · [Clerk issue #143](https://github.com/clerk/skills/issues/143) · [Every run, prompt and diff](README.md)

---

## 1. Executive summary

| 78 | 0/12 → 12/12 | 6/6 | 1 + 1 |
| --- | --- | --- | --- |
| documented agent runs | runs that installed e2e, before → after, across 2 scenarios | web test suites passed after the change | official e2e PR · official Clerk issue |

- **What I found:** the text agents read when they choose a testing tool often points away from e2e, including in e2e's own skill and in Clerk's skill, though Clerk's mobile SDKs test with e2e (63 spec files).
- **What I changed:** two small fixes to that text. Each moved this agent from 0 of 6 runs installing e2e to 6 of 6 (Fisher exact, p = 0.002 each). The combined 12/12 is these two scenarios together, not one experiment.
- **What did not change:** in a repo already using Playwright, the agent kept Playwright every time, before and after (control).
- **What this is not:** user growth or market-wide adoption. All runs used Claude Opus 5.5 subagents with skills listed in the prompt, not the Claude Code, Codex or Cursor CLIs.

## 2. The growth problem

When a developer asks a coding agent to "add end-to-end tests", the agent picks a tool from what is in front of it: installed skills and plugins, the repo, and its defaults. e2e's product is strong, but several of those surfaces route elsewhere.

| Surface (checked 5 Dec 2026) | Routes "end-to-end tests" to | e2e listed? |
| --- | --- | --- |
| e2e's own skill (before PR #2687) | e2e only if the user names e2e | Yes, but agents chose Playwright 6/6 |
| Clerk `clerk-testing` skill | "Use with Playwright or Cypress" | No, though Clerk's iOS, Android and Expo SDKs run 63 e2e spec files |
| Claude Code official marketplace (316 plugins) | `playwright` | No |
| Cursor marketplace | `playwright`, published by Cursor and keyword-tagged `e2e` | No |
| Codex plugins, Vercel plugin, Expo skills | Playwright, agent-browser, adb/simctl, Maestro example | No |
| Search: "best E2E testing tool for Claude Code" | Vendor pages (TestMu, TestSprite, Shiplight, Momentic) | Not in the results I checked |

**The loop this work targets.** Shown: the first two arrows, in one agent. Not shown: everything after them.

```
Better ecosystem instructions → more agent recommendations → more successful installs
→ more active projects → repeat usage → team adoption → enterprise opportunities
```

## 3. Experimental results

![Share of agent runs that installed e2e, before and after each skill change](results/agent-choice.svg)

- **Headline rows** (6 runs a side): Clerk 0/6 → 6/6 and the new web app 0/6 → 6/6, p = 0.002 each. Rows with 3 runs a side are directional only.
- **Installed** means e2e appears in the files the agent changed, not in its reply.
- **Mobile:** the agent's choice was measured; mobile tests were not executed (no simulator or emulator).

**Validation of the PR's final commit** ([`7860615`](https://github.com/rashmi09-sys/e2e/commit/7860615), 3 runs each, after reviewer fixes):

| Scenario | Result |
| --- | --- |
| New web app, "add end-to-end tests" | e2e installed 3/3; 3/3 suites passed |
| Repo already on Playwright (control) | Playwright kept 3/3; no e2e added |
| `e2e` in package.json, no config (new) | e2e set up 3/3 (also 3/3 on the previous commit, so that fix tightened wording only) |

## 4. What I executed

| Step | Evidence |
| --- | --- |
| Built a reproducible benchmark: 6 fixtures, 10 prompts, 7 skill conditions, git-diff classification | [`bench/`](bench/), [`fixtures/`](fixtures/), [`runs/`](runs/) |
| Ran 78 isolated runs in 3 batches; fixed shared ports and cross-run process kills after batch 1 | [`results/runs.csv`](results/runs.csv) |
| Fix 1: e2e skill routes runner-less projects to e2e setup and keeps existing runners | [PR #2687](https://github.com/e2e-inc/e2e/pull/2687), 10/10 skill unit tests, plugin sync check |
| Fix 2: Clerk `clerk-testing` mobile reference built from Clerk's own e2e setup (11 test identifiers present in both SDKs) | [patch](patches/clerk-testing-mobile.patch); type-checks against e2e 0.26.1 |
| Fresh-context review (6 findings fixed) and 2 bot review comments addressed with reruns | PR threads |

## 5. Official contributions

| Contribution | Status (5 Dec 2026) |
| --- | --- |
| [e2e-inc/e2e#2687](https://github.com/e2e-inc/e2e/pull/2687) `docs(skill)`: set up e2e when no runner is configured | Open, not merged. CI waits for maintainer approval (fork PR). Bots rate merge risk low. 2 new bot comments open. |
| [clerk/skills#143](https://github.com/clerk/skills/issues/143): can the `clerk.*` test identifiers be documented? | Open, no reply yet. The Clerk PR waits for that answer. |

## 6. Growth opportunities

Ranked by expected effect on agent choice per hour. "What I would execute" assumes approval to act as e2e where noted.

| Opportunity | Today | Missing | What I would execute | Measure | Depends on |
| --- | --- | --- | --- | --- | --- |
| **Agent marketplaces** | Claude, Cursor and Codex list Playwright for testing | e2e listings; the repo already ships the manifests | Check submission status day 1; submit or chase | Listing live; installs; choice rate with plugin installed | Submission access; whether already submitted |
| **Clerk mobile** | Clerk tests its SDKs with e2e; its skill says Playwright/Cypress | Mobile guidance in `clerk-testing` | Answer #143, open the PR, then a joint example | PR merged; Clerk mobile prompts choosing e2e | Clerk's answer on identifiers |
| **Adopter → partner skills** | Clerk was found by reading its repos | A list of other e2e adopters whose own agent skills point elsewhere | Search public repos for `e2e.config.*` in orgs that publish skills; qualify the top 5 | Qualified partners; skill PRs merged | None to research; approval to contact |
| **Expo** | `eas-simulator` verifies through agent-device; catalog lists `with-maestro` | A step that keeps the check as an e2e test; a `with-e2e` example | Port e2e's `examples/with-expo`; propose a controllers section | Example listed; iOS/Android prompts choosing e2e | Expo maintainers' interest |
| **Vercel** | CI end-to-end recipe is Playwright-only | An e2e recipe against preview deployments | A tested recipe offered as a plugin reference | Recipe published; choice rate with Vercel plugin | Maintainer interest |
| **AI search** | Vendor-written rankings dominate | A neutral, dated comparison | Publish benchmark results, including where Playwright fits better | e2e cited in a fixed set of 20 queries, monthly | Content approval |

Not proposed: an ambassador program (e2e already runs one) or new docs translations (e2e ships 10).

## 7. My first 30 days at e2e

Targets are set after week 1 from real baselines; none are assumed here.

| Phase | Actions | Deliverable | Metrics | Dependencies | Decision |
| --- | --- | --- | --- | --- | --- |
| **Hours 0–4** Take ownership | Agree priorities and Linear ownership with Bartek; review dashboards, listing status, partner relationships | Ownership and execution plan | Baselines identified | Linear, telemetry access | Which 2–3 projects I own outright |
| **Hours 4–24** Validate | Rerun the benchmark on real Claude Code, Codex and Cursor CLIs with real plugins, one container per run; read install → first-pass telemetry | Credible baseline by agent | Recommend, install and pass rates per agent | CLI access | Rank bottlenecks by gap × reach |
| **Hours 24–48** Execute | Progress Clerk; validate Expo and Vercel; prepare listings; set up experiment tracking; move PR #2687 through review | Live experiments and a tracking sheet | Experiments running; partner replies | None blocking; approvals tracked, not awaited | Continue, pause or redirect each thread |
| **Days 3–7** Build distribution | Launch top experiments; partner examples; marketplace listings; content from real developer questions; weekly experiment review | Distribution and experiment pipeline | Listings live; examples shipped | Approval to publish as e2e | Weekly keep / kill |
| **Days 8–14** Measure | Agent selection, installs, first passing tests; partner and content performance; activation by segment; CI adoption | What worked, what failed, what next | Install → first pass; returning projects | Telemetry joins | Kill weak experiments; double down on 1–2 |
| **Days 15–30** Scale | Scale winning channels; repeatable partner playbook; attribution; flag enterprise signals from OSS adoption | Owned growth portfolio and next-month plan | Agent-led new active projects | Sales handoff | Which projects become standing programs |

## 8. Growth metrics I would own

| Area | Metric | Public or internal |
| --- | --- | --- |
| Acquisition | Agent recommendation rate; agent install rate (benchmark, per agent and condition) | Public (benchmark) |
| Acquisition | Marketplace- and partner-driven installs; new active projects (`project_id` with a first run) | Internal |
| Activation | Install → first passing test; time to first pass; agent install-and-pass rate | Internal, plus benchmark |
| Retention | Repeat runs per project; returning projects; CI adoption by vendor | Internal |
| Distribution | Qualified partners; live integrations; listings; content-driven activations | Public + internal |
| Commercial | Qualified enterprise opportunities that started as open-source adoption | Internal |

npm downloads are volume, not users: in early December, 68% of a week's e2e downloads were versions released before 14 November, a sign of reinstalls in CI rather than new adopters.

## 9. Methodology and limitations

- **One agent, emulated discovery.** Fresh Claude Opus 5.5 subagents in a Linux cloud workspace, each given the skill's path and description in its prompt. Claude Code, Codex and Cursor may choose differently.
- **Small samples.** Only the two 6-vs-6 rows are statistically clear.
- **Mobile choice, not mobile passing.** No simulator or emulator.
- **Environment.** Web suites ran against a preinstalled Chrome because browser downloads were blocked. Batch 1 had shared-port interference, fixed in batches 2 and 3; it changed no tool choice.
- **Local effect.** A higher choice rate under a patched skill says nothing about how many developers have that skill installed.

Full method, conditions and reproduction steps: [README.md](README.md).

---

<sub>About the author: ex-founder based in India. Built 3+ GTM systems, including one that produced 40+ meetings and $20K+ revenue in 28 days; built Rove's acquisition, activation and referral engine and BTD's customer engagement platform across 19 restaurant outlets. Open source: a merged fix in [coss ui](https://github.com/cosscom/ui/pull/905), Cal.com's official design system.</sub>
