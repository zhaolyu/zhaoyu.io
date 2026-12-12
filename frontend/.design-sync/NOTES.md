# design-sync notes — zhaoyu.io

Read this before re-running `/design-sync`. `config.json` alongside pins the target project.

## Current state (checked against the code 2026-10-26)

- **Registry:** 20 cards in `src/lib/constants/design-system.ts`: 11 foundations
  (`color, status, data-viz, surface, type, type-rhythm, spacing, radius, elevation, motion,
layout`) and 9 components (`hero, system-card, note-card, model-card, section-header,
stat-card, data-table, annotated-chart, segmented`).
- **Last recorded sync:** re-sync 7 (2026-10-26) from `main@e1bb2f5`, all 20 cards. The
  Design project matches that build; a later `app.css` change means a full re-upload again.
- **Fonts in the bundle:** `fonts/` ships every face the site loads (Geist Sans, Geist Mono,
  Source Serif 4 at 400, 400 italic and 600: 5 files, 103 KB) and `styles.css` carries both
  metric-matched fallbacks (`FONT_FILES` and `FALLBACK_FAMILIES` in
  `scripts/design-system-styles.mjs`, guarded by `design-system-styles.test.ts`). Uploaded
  in re-sync 7, so `--font-serif` resolves in designs.
- **The cards themselves render in the fallback faces, not Geist** (see re-sync 7). Designs
  are unaffected; only the human-facing previews are.

## Shape: hand-authored preview bundle (off-script)

This is a SvelteKit 3 / Svelte 5 site, not a React component library, so the design-sync
converter (`package-build.mjs` / esbuild bundle / `_ds_bundle.js`) does not apply.
`pnpm build && pnpm design-system` (from `frontend/`) runs
`scripts/build-design-system.mjs`, which prerenders one self-contained HTML per card from
`src/routes/design-system/[card]` (real components, compiled CSS inlined, hydration payload
stripped) into `design-system/` (gitignored) and stamps a first-line `@dsCard` marker.

Durable facts from syncs 1–6 (2026-08-16 to 2026-08-23):

- **Target project:** **zhaoyu.io**, `fb0221b2-12c4-4b10-8c83-6b215f6f677d`
  (https://claude.ai/design/p/fb0221b2-12c4-4b10-8c83-6b215f6f677d), pinned in
  `config.json`.
- **Layout** is `<group>/<slug>.html` (`foundations/`, `components/`), plus `README.md`,
  `styles.css` and `fonts/`, not the converter's `components/<group>/<Name>/<Name>.html`.
  The Design System pane indexes cards from the `@dsCard` first line; no `register_assets`
  call is needed. `design-system/index.html` is a local browse index with no `@dsCard`
  marker, outside the plan globs, never uploaded.
- **No `_ds_sync.json` anchor:** its `keyRecipe`/hash envelope belongs to the converter
  shapes. Every re-sync re-uploads all cards and hand-derives deletes by diffing
  `list_files` against `design-system/`.
- **`finalize_plan` rejects an omitted `deletes`**; pass `[]` explicitly.
- **Every card inlines `app.css`**, so any token change means a full re-upload.
- **A new token group needs adding to `SWATCH_GROUPS`** in `TokenGrid`, or its card ships
  as an unlabelled text list.
- **CSP meta nondeterminism:** regenerated cards differ from the previous build only in the
  second `sha256-…` of the `<meta http-equiv="content-security-policy">` `script-src` (the
  stripped hydration script). Mask it when diffing to decide whether a re-sync has anything
  to upload.
- **The build reads the working tree, not HEAD.** A stale uncommitted copy edit once
  shipped employer figures inside a card (re-sync 5, fixed the same day). `get_file` on a
  remote card plus a sha256 compare confirms what landed.
- **Files the Design side creates** (`templates/**`, `uploads/**`, `screenshots/**`,
  `_ds_*`, `_adherence.oxlintrc.json`, `github.md`) are outside the plan globs; never touch
  them.
- **`styles.css` + `fonts/`** are built from `static/tokens.css` (179 custom properties,
  drift-guarded), and `.design-sync/conventions.md` is prepended to the generated README;
  `design-system-styles.test.ts` guards both.

## Re-sync 7 — 2026-10-26, hero + layout + model-card (17 → 20 cards, all re-uploaded)

- Source: `main@e1bb2f5`, built in a detached worktree
  (`.claude/worktrees/design-sync-2026-10-05`) because the shared checkout sat on a docs
  branch. Pre-flight: `pnpm install --frozen-lockfile`, `pnpm test` (997 passed; the drop
  from 1085 is the cost-guard retirement, #96, deleting 5 test files), the disclosure guard
  and `design-system-styles` run on their own (724 passed), build, bundle, and the
  `[redacted]` grep empty.
- **Login first.** `DesignSync` refused every call until `/design-login` was run from an
  interactive Claude Code terminal on the PC. A session driven from the phone (Remote
  Control) counts as non-interactive and cannot run it; once it has been run on the machine,
  the phone session reuses it.
- Pre-upload `list_files`: 17 cards, 2 fonts, `styles.css`, README, no sentinel (consumed
  again). Every remote card and font path still existed on disk, so `deletes: []`.
- **Render check, scripted this time.** The Playwright headless shell at
  `%LOCALAPPDATA%/ms-playwright/chromium_headless_shell-1208/` driven over CDP (Node's
  global `WebSocket`, no Playwright package needed) loaded every card at its `@dsCard`
  viewport and reported content height, loaded font faces, failed requests and console
  errors; a full-page capture covered the dark halves of the three new cards. No script
  errors on any card. Two pre-existing findings, neither introduced by this build:
  - **Cards never load the real fonts.** The inlined `app.css` points its `@font-face` rules
    at `/_app/immutable/assets/<face>.<hash>.woff2`, a path that exists on the live site and
    nowhere in the bundle or the Design project, so every card renders in the metric-matched
    `Geist Sans Fallback`. Designs are unaffected: `styles.css` → `fonts/` resolves (re-sync
    6 proved it). Fix belongs in `build-design-system.mjs`: rewrite those URLs to
    `../fonts/<face>.woff2` (unhashed names) while inlining.
  - **12 of 20 cards are taller than their declared `height`.** Worst: `system-card` +1495,
    `hero` +1450 (its `min-height: 85vh` grows with whatever frame it is given, so the dark
    variant always sits below the fold), `model-card` +936, `annotated-chart` +832. Both
    themes render correctly once scrolled; the declared heights only set the first view.
  - Cosmetic: the compact `model-card` stretches to the height of the full card beside it,
    leaving an empty panel.
- Atomic path, one `finalize_plan` (writes `foundations/**, components/**, styles.css,
fonts/**, README.md, _ds_needs_recompile`; `deletes: []`), one file per `write_files`:
  sentinel → `styles.css` → 5 fonts → README → 11 foundations → 9 components → sentinel
  re-arm. 29 calls, all `written: 1`. Post-upload `list_files` = 20 cards + 5 fonts +
  `styles.css` + README + sentinel, matching disk; the Design-side files were untouched.
- Bundle: 20 cards, 2039 KB, plus `styles.css` (9 KB) and `fonts/` (5 files, 103 KB).

## Re-sync procedure

0. `git fetch && git status` — the checkout must be **clean and at
   `origin/main`** (fast-forward a worktree branch if it lags). The build reads
   the working tree, not HEAD: a stale index or uncommitted copy edit ships
   inside the cards.
1. `cd frontend && pnpm install --frozen-lockfile && pnpm test && pnpm build && pnpm design-system`.
   `pnpm test` is not optional here: `disclosure-guard.test.ts` scans the same
   sources the cards render from, and it is the only thing standing between a
   dirty tree and an employer figure inside a card. Then
   `grep -rl '\[redacted\]' design-system/` must come back empty (the
   placeholder is not a leak, but it is not a card either).
2. `DesignSync(list_files)` on the pinned project → project is non-empty and
   pinned before the run → **atomic path**. An authorization refusal here means
   `/design-login` has not been run on this machine; it needs an interactive terminal,
   not a phone-driven session (see re-sync 7). Before planning the upload, render-check
   the cards the way re-sync 7 did.
3. Diff `list_files` against `design-system/`: any remote path under
   `foundations/` or `components/` that disk no longer has goes into the plan's
   `deletes` explicitly.
4. `finalize_plan` with writes `foundations/**, components/**, styles.css,
fonts/**, README.md, _ds_needs_recompile` (add new top-level groups if the
   registry grew one), then: sentinel → all writes → deletes → sentinel.
   `styles.css` and `fonts/**` are what rendered designs actually consume —
   omitting them leaves the agent building against tokens that resolve to
   nothing.
5. Skip `_ds_sync.json` (see above).

## Known gaps / follow-ups (not blockers)

- **Cards render in fallback fonts** (found 2026-10-26, fixed 2026-12-11 in the build, not
  yet re-synced): `rewriteFontUrls` in `scripts/design-system-styles.mjs` points the inlined
  `@font-face` URLs of the five shipped faces at `../fonts/`. Details under re-sync 7.
- **`@dsCard` heights under-declared on 12 of 20 cards** (found 2026-10-26, open): the
  first view of `hero`, `model-card` and others shows the light variant only. Measure
  `scrollHeight` per card and declare it, or lay the two themes side by side.
- No `.d.ts` / `.prompt.md` per component — not applicable to Svelte
  components; the design agent gets previews + README + `styles.css`.
