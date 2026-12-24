import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Two rules about component styles that used to live only in prose:
 *
 * 1. Design values come from tokens in src/app.css. A colour, length or
 *    duration written as a literal in a component <style> block (outside
 *    var(...) and outside custom-property definitions) is a finding. A 1px
 *    hairline is not. Today's literals are a counted allowance per file; the
 *    count may only go down, and when it does the allowance below is lowered
 *    to match, so it cannot creep back up.
 *
 * 2. Content always renders. Markup is never gated on a visibility flag
 *    (`{#if visible}` does not prerender), and any rule on a `.reveal`
 *    element sits inside `@media (scripting: enabled)`, so readers without
 *    JavaScript see the content.
 */

const ROOT = process.cwd();

function svelteFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...svelteFiles(path));
    else if (entry.name.endsWith('.svelte')) out.push(path);
  }
  return out;
}

const files = svelteFiles(join(ROOT, 'src')).map((abs) => {
  const source = readFileSync(abs, 'utf8');
  const styles = [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
    .map((m) => m[1].replace(/\/\*[\s\S]*?\*\//g, ''))
    .join('\n');
  const markup = source
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '');
  return { path: relative(ROOT, abs).split(sep).join('/'), styles, markup };
});

const LITERAL =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(|(?<![\w-])-?\d*\.?\d+(?:px|rem|em|ms|s)\b/g;
const VAR_CALL = /var\([^()]*(?:\([^()]*\))?[^()]*\)/g;

function countLiterals(css: string): number {
  let count = 0;
  for (const [, prop, value] of css.matchAll(/([\w-]+)\s*:\s*([^;{}]+);/g)) {
    if (prop.startsWith('--')) continue;
    const hits = value.replace(VAR_CALL, '').match(LITERAL) ?? [];
    count += hits.filter((h) => h !== '1px').length;
  }
  return count;
}

/** Today's literals per file (2026-12-11). Lower an entry when you remove some. */
const LITERAL_ALLOWANCE: Record<string, number> = {
  'src/lib/components/design-system/TokenGrid.svelte': 14,
  'src/lib/components/features/builder/BuilderCard.svelte': 9,
  'src/lib/components/features/career-chart/CareerTimeline.svelte': 3,
  'src/lib/components/features/case-study/CaseStudyArticle.svelte': 3,
  'src/lib/components/features/case-study/MigrationArchDiagram.svelte': 4,
  'src/lib/components/features/code-manifesto/CodeManifesto.svelte': 65,
  'src/lib/components/features/connect/Connect.svelte': 84,
  'src/lib/components/features/fleet/FleetDailyChart.svelte': 2,
  'src/lib/components/features/hero/Hero.svelte': 1,
  'src/lib/components/features/latency-sim/LatencySim.svelte': 54,
  'src/lib/components/features/models/MentalModels.svelte': 2,
  'src/lib/components/features/notes/EngineeringNote.svelte': 16,
  'src/lib/components/features/notes/EngineeringNotes.svelte': 5,
  'src/lib/components/features/notes/NoteExcerptCard.svelte': 1,
  'src/lib/components/features/persona/PersonaSection.svelte': 15,
  'src/lib/components/features/skills/Skills.svelte': 34,
  'src/lib/components/features/work/ProjectCard.svelte': 18,
  'src/lib/components/features/work/WorkSection.svelte': 5,
  'src/lib/components/layout/Navbar.svelte': 39,
  'src/lib/components/layout/StandaloneNavbar.svelte': 11,
  'src/lib/components/layout/TelemetryFooter.svelte': 14,
  'src/lib/components/layout/ThemeToggle.svelte': 11,
  'src/lib/components/ui/BrowserMock.svelte': 16,
  'src/lib/components/ui/SectionHeader.svelte': 9,
  'src/lib/components/ui/Segmented.svelte': 3,
  'src/lib/components/ui/StatCard.svelte': 3,
  'src/lib/components/ui/StatusPill.svelte': 3,
  'src/lib/components/ui/TokenStream.svelte': 69,
  'src/lib/components/ui/chart/AnnotatedLineChart.svelte': 1,
  'src/lib/components/ui/chart/ChartFrame.svelte': 5,
  'src/routes/(main)/+page.svelte': 2,
  'src/routes/(main)/blog/+page.svelte': 30,
  'src/routes/(main)/blog/[slug]/+page.svelte': 4,
  'src/routes/(main)/fleet/+page.svelte': 1,
  'src/routes/(main)/models/+page.svelte': 1,
  'src/routes/(main)/work/[slug]/+page.svelte': 11,
  'src/routes/(standalone)/ai-manifesto/+page.svelte': 70,
  'src/routes/+error.svelte': 17,
  'src/routes/+layout.svelte': 2,
  'src/routes/design-system/+page.svelte': 4,
  'src/routes/design-system/[card]/+page.svelte': 2,
  'src/routes/og/[slug]/+page.svelte': 50,
};

/** Removes every `@media (...scripting: enabled...) { ... }` block. */
function withoutScriptingBlocks(css: string): string {
  let out = css;
  for (;;) {
    const start = out.search(/@media[^{]*scripting:\s*enabled[^{]*\{/);
    if (start < 0) return out;
    let i = out.indexOf('{', start) + 1;
    for (let depth = 1; depth > 0 && i < out.length; i++) {
      if (out[i] === '{') depth++;
      else if (out[i] === '}') depth--;
    }
    out = out.slice(0, start) + out.slice(i);
  }
}

describe('component styles use tokens', () => {
  it('finds the components', () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it('counts literals the way the allowance assumes', () => {
    expect(countLiterals('a { margin: 4px; color: #fff; border: 1px solid var(--x); }')).toBe(2);
    expect(countLiterals('a { --local: 4px; padding: var(--space-sm, 2px); }')).toBe(0);
  });

  it('adds no hardcoded design value beyond each file’s allowance', () => {
    const over: string[] = [];
    const stale: string[] = [];
    for (const { path, styles } of files) {
      const count = countLiterals(styles);
      const allowed = LITERAL_ALLOWANCE[path] ?? 0;
      if (count > allowed) over.push(`${path}: ${count} literals, allowance ${allowed}`);
      if (count < allowed)
        stale.push(`${path}: ${count} literals, lower the allowance from ${allowed}`);
    }
    expect(over, 'use a token from src/app.css (add one there if none fits)').toEqual([]);
    expect(stale, 'the allowance only goes down: lower it to the new count').toEqual([]);
  });

  it('keeps no allowance for a file that no longer exists', () => {
    const paths = new Set(files.map((f) => f.path));
    expect(Object.keys(LITERAL_ALLOWANCE).filter((p) => !paths.has(p))).toEqual([]);
  });
});

describe('content always renders', () => {
  it('never gates markup on a visibility flag', () => {
    const gated = files
      .filter(({ markup }) =>
        /\{#if\s[^}]*\b(?:visible|isVisible|sectionVisible|inView|revealed)\b/.test(markup),
      )
      .map((f) => f.path);
    expect(gated, 'render the content always; animate the reveal in CSS').toEqual([]);
  });

  it('styles .reveal only under @media (scripting: enabled)', () => {
    const exposed = files
      .filter(({ styles }) => /\.reveal\b[^{}]*\{/.test(withoutScriptingBlocks(styles)))
      .map((f) => f.path);
    expect(exposed, 'a reveal rule outside the scripting query hides content without JS').toEqual(
      [],
    );
  });
});
