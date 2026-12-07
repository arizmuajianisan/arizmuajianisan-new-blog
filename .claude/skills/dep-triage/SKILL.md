---
name: dep-triage
description: Use when handling dependency updates in this repo - a Dependabot PR that did not auto-merge (major bump, failed CI, grouped PR containing a major), a Dependabot or GitHub security alert, a vulnerable transitive package, or a pnpm install/peer/override problem after bumping packages.
---

# Dependency Triage

## Overview

Minor/patch Dependabot PRs merge themselves once CI is green. What reaches a human: **major bumps**, **transitive security fixes Dependabot can't reach**, and **alerts with no reachable fix**. This is a prerendered static site on Cloudflare Workers, so judge every alert by whether the vulnerable code actually runs, not by severity.

SECURITY.md has the background and the accepted-alerts table. Where it and this skill disagree (pins, dismissal reasons), follow this skill and correct SECURITY.md in the same PR.

Dependabot is the only updater. `renovate.json` is leftover template config: Renovate is not installed and has never opened a PR.

## Step 0: check what is actually live

The request may be out of date, and so may your `node_modules`.

```bash
git fetch origin && git status -sb                  # branch from origin/main, not a stale local main
pnpm install --frozen-lockfile                       # pnpm why reads node_modules; sync it first
gh pr list --author app/dependabot --state open
# {owner}/{repo} is filled in by gh when run inside this checkout
gh api repos/{owner}/{repo}/dependabot/alerts --paginate \
  -q '.[] | select(.state=="open") | "\(.number)\t\(.security_advisory.severity)\t\(.dependency.package.name)\t\(.security_vulnerability.vulnerable_version_range)\t→ \(.security_vulnerability.first_patched_version.identifier // "NO PATCH")"'
gh api repos/{owner}/{repo}/dependabot/alerts --paginate \
  -q '.[] | select(.state=="dismissed") | "\(.number)\t\(.dependency.package.name)\t\(.dismissed_reason)"'
pnpm why <pkg>                                       # or, without installing: grep -nE "^  <pkg>@" pnpm-lock.yaml
```

- Report mismatches to the owner before acting (alert already fixed, PR already merged, other open alerts they didn't mention).
- Compare the dismissed alerts with SECURITY.md's "Currently accepted" table; fix the table if it's stale.
- Ignore the alert's `scope` field: `nuxt` sits in `dependencies`, so every transitive alert reports `runtime`.
- A withdrawn alert returns HTTP 410; skip it.

## Security alert: decide per package

For each vulnerable package, find **every copy** in the lockfile and the parent chain that pins it, then:

| Situation | Action |
|---|---|
| Direct dependency | `pnpm update <pkg>` |
| Transitive, parent's latest release accepts the fix | `pnpm update <parent>` (patch available but no Dependabot PR usually means a parent pins with `~` or exact) |
| Transitive, same-major fix, parent pins too tight | Override (below) |
| Fix only in a **new major**, parents haven't moved | Check reachability: runs on untrusted input → override + smoke test (see Major bump); never runs, or runs only on trusted input → dismiss |
| No patch at all | Check reachability, then dismiss |

**Reachability, concretely:** find which files in the parent `require`/`import` the package, and whether those code paths run in this project's build, dev server, or Worker. Example: `tar` arrives via `@mapbox/node-pre-gyp` ← `@vercel/nft` ← `nitropack`; node-pre-gyp only uses tar in its install/package commands, and nft never runs them, so tar is unreachable. Code that never runs is `not_used`; code that runs but only on trusted input (build, lint, or dev server over the owner's own content and sources) is `tolerable_risk`. Nothing here takes untrusted input except the deployed Worker, and it serves only static files.

**Overrides** go in `pnpm-workspace.yaml` under `overrides:` (pnpm 11+ ignores `pnpm.overrides` in package.json; this repo pins pnpm 12):

```yaml
overrides:
  'ws@>=8.0.0 <8.23.0': '^8.23.0'      # ranged key, caret value
```

- **Key:** a range covering only the vulnerable versions, so it can't touch a newer copy (downgrade) or an older-major copy you're dismissing.
- **Value:** `^x.y.z`, not `>=x.y.z`, which could pull in a future major.
- Exact pin (`'pkg': 'x.y.z'`) only when there is a single copy and a ranged key didn't take.
- Apply with plain `pnpm install` (`--frozen-lockfile` fails after an override change), then verify in the lockfile that every copy in the vulnerable range is gone. Several versions remaining is fine if none is vulnerable.
- An override that lifts a copy outside its parent's declared range (e.g. past a `~` pin) needs the build plus `pnpm dev` to load once.
- Leave existing override entries alone unless the change is about them.
- Remove an override once its parent ships the fix.

**Dismiss** with a reason and a comment naming the chain, after the PR with the SECURITY.md table update merges:

```bash
gh api -X PATCH repos/{owner}/{repo}/dependabot/alerts/<n> \
  -f state=dismissed -f dismissed_reason=not_used \
  -f dismissed_comment="<pkg> only via <a> <- <b>; <why it never runs>. See SECURITY.md."
```

## Major bump PR (didn't auto-merge)

Green CI only proves lint, typecheck, and `nuxt build`. It does **not** exercise `wrangler`, the Worker runtime, or client-side hydration.

1. Read the release notes / migration guide. List the breaking changes that touch this repo (`nuxt.config.ts`, `content.config.ts`, `wrangler.jsonc`, `app/`).
2. `gh pr checkout <N> && pnpm install --frozen-lockfile`
3. `pnpm run lint && pnpm run typecheck && pnpm run build`
4. Deploy-path packages (`wrangler`, `nuxt`, `nitropack`, `@nuxt/content`) and any override forcing a new major: also run
   `pnpm exec wrangler deploy --dry-run --outdir .wrangler/dry` and `pnpm run preview:cf`, then smoke-test in the local Worker:
   - `/`, `/posts`, `/about`, `/showcase`, `/tags`, `/rss.xml`, `/sitemap.xml`
   - **a post URL with a trailing slash, hit directly** (`/blog/2026/<slug>/`): must render, not go blank (the hydration-key bug fixed in `app/pages/blog/[...slug].vue`)
   - a draft post's URL must 404
5. Fixes go on the PR branch as your own commit (Dependabot stops rebasing it; fine if merging soon), or on a new branch from it.
6. Can't adopt yet: comment `@dependabot ignore this major version` on the PR; minors of the current major keep flowing.

## pnpm gotchas after any change

- `git diff pnpm-workspace.yaml`: if pnpm silently added `minimumReleaseAgeExclude`, remove it and pin the previous release instead (`pnpm add <pkg>@<prev>` for a direct dep, override value `^<prev>` for a transitive one). pnpm enforces a 1-day minimum release age, and the exclusion breaks later installs. If the previous release isn't patched, wait a day.
- A package that is both a dependency and a peer (e.g. `@nuxt/ui` → `@tiptap/*`) stuck on an old version: `pnpm remove <pkg> && pnpm add <pkg>@^x`, then grep `pnpm-lock.yaml` for the old version.
- A new native dependency needs `allowBuilds` in `pnpm-workspace.yaml` (`better-sqlite3` and `workerd` must stay `true`).

## Shipping

Branch from `origin/main`: `fix/deps-<pkg>` for security, `chore/deps-<pkg>` otherwise; commit `fix(deps): ...` / `chore(deps): ...`. Run `pnpm run lint && pnpm run typecheck && pnpm run build`. `main` requires `ci (ubuntu-latest, 22)` and an up-to-date branch: after other merges run `gh pr update-branch <N>`. Open the PR and stop: the owner merges major bumps and security PRs (squash). The local branch then needs `git branch -D`. Fixed alerts close themselves once the lockfile is on `main`; run dismissals after the merge.

## Common mistakes

| Mistake | Fix |
|---|---|
| Acting on the request as described without checking live state | Step 0 first |
| Trusting `pnpm why` with stale `node_modules` | `pnpm install --frozen-lockfile`, or read the lockfile |
| Treating `scope: runtime` as "ships to production" | Trace the chain and check reachability |
| Override in `package.json` | `pnpm-workspace.yaml` |
| Exact pin, or a key that hits another copy | Ranged key over the vulnerable range only |
| Override value `>=x.y.z` | `^x.y.z` |
| Forcing a new major through an override for unreachable code | Dismiss `not_used` with the chain |
| Merging a wrangler/nuxt major on green CI alone | Dry-run + `preview:cf` smoke test |
| Leaving a `minimumReleaseAgeExclude` pnpm added | Remove it, use the previous release |
| Dismissing without updating SECURITY.md | Same PR updates the table |
