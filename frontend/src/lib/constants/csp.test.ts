import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import config from '../../../kit.config.js';

/**
 * The CSP is the site's main defence against injected script, and it is easy to
 * weaken by accident — a third-party widget that "needs" 'unsafe-inline', or a
 * stray origin pasted in to make one console error go away.
 *
 * These tests pin the shape of the policy rather than its exact contents: new
 * origins may be added deliberately, but the escape hatches that would make the
 * policy decorative must stay out.
 */

const csp = config.csp;
const directives = csp?.directives ?? {};

const scriptSrc: readonly string[] = directives['script-src'] ?? [];
const connectSrc: readonly string[] = directives['connect-src'] ?? [];

describe('CSP configuration', () => {
  it('is delivered in hash mode', () => {
    // 'auto' would emit nonces, which cannot work on prerendered HTML: the
    // markup is built once and served to every visitor, so a nonce would be
    // shared by all of them and stop being a secret.
    expect(csp?.mode).toBe('hash');
  });

  it('declares the directives that make a policy restrictive', () => {
    for (const directive of [
      'default-src',
      'script-src',
      'object-src',
      'base-uri',
      'form-action',
    ] as const) {
      expect(directives[directive], `${directive} must be set`).toBeDefined();
    }
    expect(directives['object-src']).toEqual(['none']);
  });

  it("never allows 'unsafe-inline' or 'unsafe-eval' for script", () => {
    // Either one lets an injected <script> run and makes the rest of the policy
    // decorative.
    expect(scriptSrc).not.toContain('unsafe-inline');
    expect(scriptSrc).not.toContain('unsafe-eval');
  });

  it('allows no wildcard or plaintext-http source anywhere', () => {
    for (const [directive, sources] of Object.entries(directives)) {
      for (const source of sources as readonly string[]) {
        expect(source, `${directive} must not use a wildcard`).not.toBe('*');
        expect(source, `${directive} must not allow http:`).not.toMatch(/^http:\/\//);
      }
    }
  });

  it('allows the Cloudflare Web Analytics beacon to load and report', () => {
    // Cloudflare injects the beacon at the edge. Without these two origins the
    // browser refuses it and the site collects no traffic data at all — the
    // state the site shipped in until this was fixed.
    expect(scriptSrc).toContain('https://static.cloudflareinsights.com');
    expect(connectSrc).toContain('https://cloudflareinsights.com');
  });

  it('allows every inline script in app.html by its exact sha256', () => {
    // Hash mode only covers the scripts SvelteKit emits. An inline script in
    // app.html runs only if its hash is pinned in script-src, so an edit to it
    // without a new hash ships a site whose theme script the browser refuses.
    const html = readFileSync(resolve(process.cwd(), 'src/app.html'), 'utf8');
    const bodies = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    expect(bodies.length).toBeGreaterThan(0);
    for (const body of bodies) {
      const hash = `sha256-${createHash('sha256').update(body).digest('base64')}`;
      expect(scriptSrc, 'recompute the app.html script hash in kit.config.js').toContain(hash);
    }
  });

  it('carries no allowance left over from the retired Cost-Guard dashboard', () => {
    // /infra needed WASM compilation (PGlite) and a Cloud Run sync origin. The
    // page and its GCP backend were retired on 2026-10-25, so neither may stay
    // in the policy: an allowance with no user is attack surface.
    expect(scriptSrc).not.toContain('wasm-unsafe-eval');
    expect(connectSrc.some((source) => source.includes('run.app'))).toBe(false);
  });
});
