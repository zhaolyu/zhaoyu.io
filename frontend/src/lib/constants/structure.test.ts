import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Layout rules for src/lib that used to live only in prose:
 *   - every util and store module has a colocated *.test.ts;
 *   - every component folder that holds components has an index.ts barrel.
 */

const LIB = join(process.cwd(), 'src/lib');

/** Component folders without a barrel on 2026-12-11. Remove an entry when you add one. */
const NO_BARREL_YET = new Set(['components/design-system', 'components/ui/chart']);

function dirs(root: string): string[] {
  const out = [root];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.isDirectory()) out.push(...dirs(join(root, entry.name)));
  }
  return out;
}

const rel = (abs: string) => relative(LIB, abs).split(sep).join('/');

describe('src/lib layout', () => {
  for (const folder of ['utils', 'stores']) {
    it(`gives every ${folder} module a colocated test`, () => {
      const dir = join(LIB, folder);
      const missing = readdirSync(dir)
        .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'index.ts')
        .filter((f) => !existsSync(join(dir, f.replace(/\.ts$/, '.test.ts'))))
        .map((f) => `${folder}/${f}`);
      expect(missing, 'add a *.test.ts next to it').toEqual([]);
    });
  }

  it('gives every component folder an index.ts barrel', () => {
    const missing = dirs(join(LIB, 'components'))
      .filter((d) => readdirSync(d).some((f) => f.endsWith('.svelte')))
      .filter((d) => !existsSync(join(d, 'index.ts')))
      .map(rel)
      .filter((d) => !NO_BARREL_YET.has(d));
    expect(missing, 'export the folder’s components from an index.ts').toEqual([]);
  });

  it('keeps no barrel exemption that is no longer needed', () => {
    const stale = [...NO_BARREL_YET].filter((d) => existsSync(join(LIB, d, 'index.ts')));
    expect(stale).toEqual([]);
  });
});

/**
 * Docs an agent reads. A link to a file that is gone sends it looking, and a
 * root file that names a skill the repo lacks sends it looking outside the repo.
 */
const REPO = resolve(process.cwd(), '..');
const SKILLS = join(REPO, '.claude/skills');

function docs(): string[] {
  const out = ['CLAUDE.md', 'PUBLISHING.md', '.github/pull_request_template.md']
    .map((f) => join(REPO, f))
    .filter((f) => existsSync(f));
  if (existsSync(SKILLS)) {
    for (const d of dirs(SKILLS)) {
      for (const f of readdirSync(d)) if (f.endsWith('.md')) out.push(join(d, f));
    }
  }
  return out;
}

describe('agent-facing docs', () => {
  it('link only to files that exist', () => {
    const dead: string[] = [];
    for (const file of docs()) {
      for (const [, target] of readFileSync(file, 'utf8').matchAll(/\]\(([^)\s]+)\)/g)) {
        const local = target.split('#')[0];
        if (!local || /^[a-z]+:/i.test(local)) continue;
        if (!existsSync(resolve(dirname(file), local))) {
          dead.push(`${relative(REPO, file).split(sep).join('/')} -> ${target}`);
        }
      }
    }
    expect(dead, 'fix the link or delete the sentence').toEqual([]);
  });

  it('name no skill the repo does not have', () => {
    const have = existsSync(SKILLS) ? readdirSync(SKILLS) : [];
    const absent: string[] = [];
    for (const file of docs()) {
      for (const [, name] of readFileSync(file, 'utf8').matchAll(/`([a-z][a-z0-9-]*)` skill/g)) {
        if (!have.includes(name)) {
          absent.push(`${relative(REPO, file).split(sep).join('/')}: ${name}`);
        }
      }
    }
    expect(absent, 'a doc names a skill that is not in .claude/skills').toEqual([]);
  });
});
