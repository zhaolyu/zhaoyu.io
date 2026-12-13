import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The GitHub Actions workflows are the merge gate, so the rules about them are
 * checked here rather than stated in prose:
 *   - every third-party action is pinned to a full commit SHA (a tag can be
 *     moved under us; Dependabot bumps the SHAs);
 *   - a change to .github/ always runs CI;
 *   - markdown that code reads (frontend/.design-sync/conventions.md) runs CI;
 *   - prettier is checked wherever lint is.
 */

const WORKFLOW_DIR = resolve(process.cwd(), '../.github/workflows');
const workflows = readdirSync(WORKFLOW_DIR)
  .filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'))
  .map((f) => ({ name: f, text: readFileSync(resolve(WORKFLOW_DIR, f), 'utf8') }));

/** The quoted list items directly under `key:` (first occurrence). */
function listUnder(text: string, key: string): string[] {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim() === `${key}:`);
  if (start < 0) return [];
  const items: string[] = [];
  for (const line of lines.slice(start + 1)) {
    const m = line.match(/^\s+-\s+'([^']*)'\s*$/) ?? line.match(/^\s+-\s+"([^"]*)"\s*$/);
    if (!m) break;
    items.push(m[1]);
  }
  return items;
}

/** GitHub's filter glob: `**` crosses directories, `*` does not. */
function globToRegExp(glob: string): RegExp {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      re += '.*';
      i++;
    } else if (c === '*') re += '[^/]*';
    else re += c.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

/** Evaluates a `paths:` filter in order: the last matching pattern decides. */
function triggers(patterns: string[], file: string): boolean {
  let included = false;
  for (const p of patterns) {
    const negated = p.startsWith('!');
    if (globToRegExp(negated ? p.slice(1) : p).test(file)) included = !negated;
  }
  return included;
}

describe('GitHub Actions workflows', () => {
  it('finds the workflows', () => {
    expect(workflows.map((w) => w.name)).toEqual(
      expect.arrayContaining(['ci.yml', 'cloudflare-pages.yml']),
    );
  });

  it('pins every third-party action to a full commit SHA', () => {
    for (const { name, text } of workflows) {
      for (const m of text.matchAll(/^\s*(?:-\s+)?uses:\s*(\S+)/gm)) {
        const ref = m[1];
        if (ref.startsWith('./')) continue;
        expect(ref, `${name}: ${ref}`).toMatch(/@[0-9a-f]{40}$/);
      }
    }
  });

  it('never lets a .github/ change skip CI', () => {
    for (const { name, text } of workflows) {
      for (const p of listUnder(text, 'paths-ignore')) {
        expect(p, `${name} paths-ignore`).not.toMatch(/^\.github/);
      }
      for (const p of listUnder(text, 'paths')) {
        expect(p, `${name} paths`).not.toMatch(/^!\.github/);
      }
    }
  });

  it('runs CI for code, workflows and markdown that code reads, and skips prose-only PRs', () => {
    const ci = workflows.find((w) => w.name === 'ci.yml')!.text;
    const paths = listUnder(ci, 'paths');
    expect(paths.length).toBeGreaterThan(0);
    for (const file of [
      'frontend/.design-sync/conventions.md',
      'frontend/src/app.html',
      '.github/workflows/ci.yml',
      '.github/pull_request_template.md',
    ]) {
      expect(triggers(paths, file), `${file} must run CI`).toBe(true);
    }
    for (const file of ['PUBLISHING.md', '.claude/skills/distribute/SKILL.md', 'LICENSE']) {
      expect(triggers(paths, file), `${file} should not need CI`).toBe(false);
    }
  });

  it('checks formatting wherever it lints', () => {
    for (const { name, text } of workflows) {
      if (!text.includes('pnpm run lint')) continue;
      expect(text, `${name} lints but does not check formatting`).toContain(
        'pnpm run format:check',
      );
    }
  });
});
