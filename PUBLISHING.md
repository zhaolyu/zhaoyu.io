# Publishing Checklist

Every content change (engineering notes, case studies, project copy, `llms.txt`) goes
through this list before merge. Code-only PRs can skip it.

This is the **reviewer's** checklist. The tests cover the mechanical rules; these are the
ones they cannot.

## Editorial

- [ ] The piece makes one claim and defends it; the title works as a standalone thesis statement.
- [ ] Every claim carries a receipt: a number, a named system, a cited study, or a specific
      incident. A note with no receipt and no mechanism should not ship at all.
- [ ] Facts, metrics, and project statuses are current. A changed number is updated
      everywhere it appears in the same PR.
- [ ] A new note, essay, or surface rewrite (hero, bio, manifesto, `llms.txt`) was read by
      a context that did not write it, and its verdict is in the PR body.
- [ ] No test was loosened to let a draft pass.

## Disclosure

- [ ] The change follows the disclosure rule in [CLAUDE.md](CLAUDE.md). The tests catch
      the phrasings and figure shapes they know; the reviewer checks the rest.

## Mechanics

- [ ] Slug is stable and canonical (`/blog/{slug}`, `/work/{slug}`); it will never be
      renamed after publish.
- [ ] Tags are accurate; the excerpt reads well standalone.
- [ ] Social preview verified (LinkedIn Post Inspector or opengraph.xyz): title,
      description, and image render correctly.
- [ ] `pnpm build` output spot-checked: the new URL is prerendered and in `sitemap.xml`.

## Visual changes

- [ ] Tokens come from `src/app.css`; a reused component has a `/design-system` card.
- [ ] Before/after screenshots at 1440 and 390, light and dark, are in the PR, with the
      measured values for any check the change touches (for example, characters per line
      on a note page, or the section left edges).
