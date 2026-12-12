# zhaoyu.io

Static SvelteKit site; run commands from `frontend/`. Verify with
`pnpm check && pnpm lint && pnpm format:check && pnpm test`, plus `pnpm build` when
routes, prerendering or the CSP change.

All site copy is in `src/lib/constants/content.ts`. When a test blocks a draft, fix the
prose; changing a gate so a draft passes is an owner decision.

Disclosure (no test can fully check this): state nothing about Versant/CNBC that is not
publicly disclosed, on any surface, flag or not. `content.ts` ships to the client and the
repository is public, so embargoed copy stays out of it. Never state the AI product's
release stage, cohort, dates, pipeline or evaluation suite. Do not credit Zhao with the
observability instrumentation or the evaluation criteria. Name no vendors and no
colleagues. Never invent a figure, date or mechanism; every employer number comes from
`SOURCES`.

Scope (the tests know only the phrasings already retired): Zhao manages 8 engineers and
2 QE and co-leads a ~20-engineer rebuild across three teams; never "directs", "leads" or
"runs" it. He may be said to lead its video and AI product areas "from product framing
through delivery". He works across the Apollo Federation supergraph and does not own it;
say nothing of its topology. The site is a subset of the master résumé: no fact, scope or
verb is stronger than the résumé's, and résumé-only material stays off. The shared auth
library's scope and release arc may be stated; the rebuild's stage and timing may not.

UI: tokens come from `src/app.css` only. Content must render with JavaScript off and
with reduced motion. Check 390px and desktop, light and dark. Restart `pnpm preview`
after each rebuild.

`/design-sync` needs an interactive local terminal.
