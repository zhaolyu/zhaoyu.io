# Cloudflare Pages configuration

Dashboard settings the deploy workflows assume. Nothing in this repo can set them.

- **Production branch** is `main` (Workers & Pages → `zhaoyu-io` → **Settings** →
  **Builds & deployments**). Every other branch deploys as a preview at
  `{branch}.zhaoyu-io.pages.dev`, with `/` replaced by `-`.
- **Preview branch control** allows the branches CI deploys ("All non-production
  branches"). Set to "None", previews return 404 or "Nothing is here yet".
- **Project name** is `zhaoyu-io`, the `--project-name` both workflows pass to
  `wrangler pages deploy`.
- **Custom domain** `zhaoyu.io` serves production only.

## Preview deployments and Cloudflare Access

Preview deployments sit behind Cloudflare Access. That is deliberate: `static/robots.txt`
is `Allow: /` with no host condition and ships identically to preview and production, so a
public preview would be a crawlable near-duplicate of zhaoyu.io on a `.pages.dev` domain,
with unshipped drafts indexable before anyone decided to ship them.

The cost is that CI cannot see its own deployment. An unauthenticated fetch of a preview
URL returns the Access login page **with HTTP 200**, so a naive check passes against a page
containing none of the site. `.github/scripts/smoke-preview.sh` treats that as
could-not-run rather than a pass, which is why it needs a credential.

### Issue the service token

This is dashboard work; nothing in this repo can do it.

1. Cloudflare **Zero Trust** dashboard → **Access** → **Service Auth** → **Create Service Token**.
   Name it for what it is (e.g. `zhaoyu-io-ci-preview`) and copy the Client ID and Client
   Secret. **The secret is shown once.**
2. Zero Trust → **Access** → **Applications** → the application covering
   `*.zhaoyu-io.pages.dev` → **Policies** → add a policy with action **Service Auth** and a
   single include rule: **Service Token** → the token you just created.
   A Service Auth policy is required. A token alone does not grant access; the application
   has to name it.
3. GitHub → repo **Settings** → **Secrets and variables** → **Actions** → add
   `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET`.

Tokens expire (1 year by default). Renewal is the same three steps.

### The check is blocking

The smoke step fails the job on exit 1 **and** on exit 2: once the token exists, absent or
rejected credentials mean something broke, not something pending. If the token is revoked
or expires, this step is what tells you.

### Running it by hand

```bash
CF_ACCESS_CLIENT_ID=... CF_ACCESS_CLIENT_SECRET=... \
  bash .github/scripts/smoke-preview.sh https://<branch>.zhaoyu-io.pages.dev
```

Exit codes are three-valued on purpose: `0` passed, `1` an assertion failed, `2` could not
run. A caller that cannot tell `2` from `0` has the defect the script exists to catch.

### If you would rather drop the gate entirely

Workers & Pages → `zhaoyu-io` → **Settings** → **General** → **Access Policy** → disable;
or delete the Zero Trust application above. Previews become world-readable. If you do this,
serve a `noindex` on preview hostnames first, or the duplicate-content problem at the top
of this section becomes real.
