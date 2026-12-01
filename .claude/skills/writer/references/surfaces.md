# Surfaces, constraints, and verified facts

Everything below lives in `frontend/src/lib/constants/content.ts` unless noted.

## Verified figures — use these, never invent new ones

**The disclosure policy governs this table.** Versant is a public company: every
employer-related number on any surface must carry a public source from `SOURCES`
in `content.ts`. `disclosure-guard.test.ts` walks every route and component —
not a hand-picked list, which is how an unsourced figure once shipped inside an
SVG — plus `case-studies.ts`, `og.ts`, `structured-data.ts` and `llms.txt`.
Add a new figure to `SOURCES` (with its public citation) before using it in prose.

| Fact                                   | Value                                          | Source                                        |
| -------------------------------------- | ---------------------------------------------- | --------------------------------------------- |
| CNBC digital audience                  | ~47M monthly unique visitors (ComScore)        | Versant Investor Day deck, Dec 2025, slide 66 |
| CNBC digital engagement                | ~394M monthly digital minutes (ComScore)       | Versant Investor Day deck, Dec 2025, slide 66 (source note slide 176); `supportingFigures` in `content.ts` |
| CNBC.com field performance             | 1.7s p75 LCP, all devices, Jul 2026            | Chrome UX Report (public field data)          |
| Direct team                            | 8 engineers + 2 QE, Core Web, Versant (CNBC)   | LinkedIn / role of record                     |
| Program scope                          | Co-leads the ~20-engineer CNBC.com rebuild across 3 teams | LinkedIn / role of record          |
| Production years                       | 10+ (intern Mar 2016 → Senior Manager Apr 2026) | Career timeline                              |
| Next-gen platform + AI investing tools | Public cover: Versant Q2-2026 earnings call    | Lazarus quote, 6 Aug 2026                     |
| NBCNews.com audience (former employer) | 87M avg. monthly unique visitors, 2024 YTD (Comscore Media Metrix, Jan to Nov) | NBC News press release, 19 Dec 2024 (`SOURCES.nbcNews2024`); context for the 2021 timeline entry |

**The rule is an allowlist, not a list of forbidden strings.** A number about
the employer ships only if it is in the table above, with a basis and a public
`SOURCES` citation. Anything else is cut — including figures that look harmless,
and including numbers you find in old copy or git history.

`disclosure-guard.test.ts` enforces this by matching the _shape_ of an employer
claim — a subscriber count, an ARR figure, a cache-hit rate, a ranking
superlative, a field-performance number, an engagement volume (minutes, views,
streams) — and failing unless the value traces to `performanceMetrics` (the
Receipts cards) or `supportingFigures` (sourced figures used in copy). Both
carry a basis and a `SOURCES` citation; adding a figure to either is how it
joins the allowlist. It deliberately does not name the figures it is protecting
against: a list of forbidden values is itself a disclosure, which is why this
paragraph no longer contains one.

Categories that are never public regardless of the number: subscription ARR,
subscriber counts, AI-assistant pilot size or pipeline internals, unannounced
roadmap items, internal governance metrics, and internal architecture topology
(subgraph counts, service inventories). Scope claims like "sole …
architect" or "I own the …" are cut for overclaiming, not for disclosure.

**Scope claims are load-bearing and constrained.** Zhao manages a direct team of
8 engineers and 2 QE and _co-leads_ a ~20-engineer rebuild across three teams.
Never write "directs", "leads", or "runs" a 20-engineer organization, in page
copy or in `llms.txt` — `positioning.test.ts` fails the build on every phrasing
of that claim. Architecture he can describe is not architecture he owns: he
works _across_ the Apollo Federation supergraph and defines how upstream
services shape its responses, but does not own gateway config, Router policy,
or supergraph composition. Use "works across" or "builds against". Do not
characterize the graph's federation depth or claim cross-entity federation
across it, and do not name subgraph counts or the service inventory.

The AI product's release stage is never stated, and it is never described as a
site-wide production surface. Its cohort size, rollout dates, pipeline
internals and **evaluation suite** are in-person material only: they never go
on any surface of this site, in any phrasing, however good the detail is.
Describe the work only at the level Versant has disclosed publicly, which
`positioning.test.ts` pins to "AI-powered investing tools" in the
"next-generation platform". What ships publicly is the 0→1 role, the
cross-functional scope including editorial, and the interface architecture. Do not attribute the observability
instrumentation or the evaluation criteria to him: the instrumentation is the
backend team's and the criteria came from editorial. Describe what the system
ships with, and do not name the vendors.
Until CNBC announces the product, the AI work is described as "leading the
frontend architecture for the AI-powered investing tools in CNBC's
next-generation platform", plus the product-area wording the owner decision
below allows, and the interface architecture (a structured-output contract
rendered as typed frontend components) at the interface level only.

**Owner decision, 2026-12-01 (master résumé v8.4; the owner approved both
widenings in the session that shipped them).**

1. **Product areas.** The site may say he leads the rebuild's video and AI
   product areas "from product framing through delivery", in the résumé's
   wording. The AI product's release stage, timing and cohort are still never
   stated.
2. **Shared auth platform.** The site may state the shared auth library's
   scope (sign-in, session, checkout, entitlements), its four web codebases
   (the legacy site and three rebuild apps, a codebase count as the résumé
   states it), and its release arc: two releases failed on a checkout edge
   case and config drift, a full user- and subscription-flow test plan on
   production config was required, and the third shipped clean. This applies
   to the shared library only. The rebuild's own stage and timing are still
   never stated.

## One story on every surface

There is no positioning flag — `goLoudPositioning` was removed. Hero, narrative
bio, social descriptions, JSON-LD, and `llms.txt` all tell the same story:
loud on role and outcomes, quiet on internals. The role is spelled once, as
`roleTitle` in `content.ts`, and every human-facing surface reads it: the hero
identity line, `<title>`, the og/twitter titles, the meta description, and
Connect. `roleLine` is the same role in the all-caps register of the OG card
eyebrow. `positioning.test.ts` enforces the shared title/employer string, the
40-word headline cap, the one-figure bio, and the scope phrasing; run it after
touching any of those surfaces. `FEATURE_FLAGS.showCnbcAiWork`
still exists, but nothing gated by it lives in the repo until CNBC announces —
a flag hides a card, not the shipped bundle.

## Surface specs

**Engineering notes** (`notesData.notes`) — see the main SKILL.md. Newest first; `date` is
display text (both "Aug 14, 2026" and "Sep 2026" ship), `dateISO` is a full `YYYY-MM-DD`,
and every note carries at least one `sources` entry. RSS sorts defensively but the array is maintained newest-first.

**Hero** (`heroContent`) — `headline.primary` states the work in one short declarative
sentence: what Zhao builds, never the role. `headline.accent` names its parts in one line and
renders as a subhead inside the same `<h1>`. Together they stay within 40 words and carry no
title or headcount (enforced by `positioning.test.ts`). `scope` is the canon scope line
(`scopeLine`), verbatim, directly under the headline. `bio` opens on the canon tenure line
(`tenureLine`), carries at most one figure, and ends on what the reader gets. `cta.primary`
and `cta.secondary` are the two button labels. `identity` is the line under the CTAs: name,
`roleTitle`, location. `tagline` is the OG card subtitle and repeats `headline.primary`;
changing it means regenerating the site card (see [publish.md](publish.md)). The canon was
set by owner decision on 2026-11-09 and replaced the craft-first hero of 2026-09-01. The
visual rules for the hero live in `.interface-design/brief.md` and
`.interface-design/system.md`.

**Selected Work cards** (`builderProjects`, the `#work` section): `title`, `category`,
`description`, `stack`, `status`, optional `metrics`, `source` and `link`. Each card opens
on the decision, then the mechanism, then the outcome, and every line traces to the master
résumé (owner decision 2026-12-01, résumé v8.4). The CNBC cards (`professional`) render in
array order, then everything else under "Independent work". The one card with a `diagram`
renders full width with its architecture diagram in its place in the order
(`groupSelectedWork` in `$lib/utils/selected-work.ts`); a metric stating a number carries
its own `source` there. `positioning.test.ts` requires the platform rebuild card first,
the edge card to open on "Co-designed", and pins the AI card to the publicly disclosed
phrasing quoted above.

**Narrative bio** (`narrativeBio`, the About section) — `title` is `roleTitle`. The
paragraphs run in the order a reader checks them: what he leads (opening on `scopeLine`
verbatim, with `tenureLine` in the same paragraph), how he leads (the AI coding-tools
standard and its CI/CD gates, described as a standard with no outcome numbers), what he built
0→1 (the frontend of CNBC's first AI product; "only frontend engineer" appears once, on the AI
work card, owner decision 2026-11-16), what his team builds (web
video), and how he grows engineers. No two-track framing: `positioning.test.ts` retires it.
Keep the through-line: builds the systems teams run on. The IC→EM→IC→EM path was deliberate.

**Persona** (`personaData`) — 2 operating-principle cards rendered in the code-manifesto
section ("Strong opinions, weakly held.") under "Platform-era foundations, still
load-bearing", each `title` + 2 short paragraphs (35–55 words each). Each
card ties an engineering principle to its business consequence.

**Footer manifesto** (`footerManifesto`) — 4 items. `title` is 3–5 words, ideally an
asymmetric comparison (`Receipts > Done`, `Loop > Model`). `body` is one sentence, 20–30 words,
stating the rule and its justification, with no digits (`content.test.ts`).

**Social descriptions** (`socialDescriptions`, a plain constant) — `meta` is exactly
`roleTitle` + ". " + `scopeLine`, within 160 characters (enforced by `positioning.test.ts`). It is the
`<meta name="description">`, the og:description, and the JSON-LD Person description
(`structured-data.ts`), so one edit moves all three. `twitter` is shorter, also opens with
`roleTitle`, and drops the numbers.

**Agent-era models** (`agentEraModels`): one `title`, one-sentence `line` and the `slug` of
the note that owns each model, rendered above the code standards. Reuse these names
across notes.

**Mental models** (`MENTAL_MODELS` in `src/lib/constants/models.ts`, page `/models`): a
`rule`, a `mechanism`, receipts from at least two distinct domains, and a named `origin`.
`models.test.ts` enforces the two domains, a rule of at most two sentences, no dashes, an
https link on any linked origin, and that every linked note resolves.

**Case studies** (`CASE_STUDIES` in `src/lib/constants/case-studies.ts`, page
`/work/{slug}`): decision records, empty until one is public. `case-studies.test.ts`
rejects a study with any empty section, an outcome without a basis, no https source,
an unknown related note, or fewer than 1,200 words.

**Code standards** (`codeStandards`) — `bad` / `good` snippet pairs with a `note`. The bad
snippet must be a real trap someone would write, commented with why it fails; the good one
must be the minimal correct version, not an idealized rewrite.

**AI manifesto** (`src/routes/(standalone)/ai-manifesto/+page.svelte`) — longer form, its
own layout. Same voice, and like the essay lane it is a place where a thesis may run past
two paragraphs.
Keep it consistent with whatever the notes currently argue; if a note contradicts the
manifesto, one of them is out of date.

**`static/llms.txt`** — hand-curated prose for agents. Markdown (headings, link lists), no
marketing register, no positioning flag. Every note link must resolve to a live slug and the
newest note must appear (`llms-links.test.ts` enforces both). `positioning.test.ts` also
holds it to the role of record, the "8 engineers and 2 QE" and co-lead phrasing, the
disclosed AI wording, and the retired-claims scan; `disclosure-guard.test.ts` scans it for
unsourced figures.

## Note tag vocabulary

Reuse before inventing:

`AI Engineering` · `Agent Architecture` · `Reliability` · `Verification` ·
`Architecture` · `Retrieval` · `Engineering Management` · `Distributed Systems` ·
`LLM Mechanics` · `System Prompt Architecture` · `Specification` · `HCI` ·
`Performance` · `React Performance` · `State Management` · `Productivity` · `Career` · `SEO` ·
`Structured Data` · `Meta` · `60fps` · `Engineering Leadership` · `Standards` · `Delegation`
