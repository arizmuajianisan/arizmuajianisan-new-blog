---
name: new-post
description: Use when starting, scaffolding, or drafting a new blog post or article for this blog, including when the owner gives a topic and says they will write the body later, or brings screenshots for a post.
---

# New Blog Post

## Overview

Every post here is a Markdown file validated by a strict schema, placed on one "station" of the plant-floor homepage by its tags, and shipped through a PR. Get the file, tags, and images right on the first commit; renaming or moving a post later changes its public URL.

The facts below are current as of writing. If `content.config.ts` or `app/utils/stations.ts` disagree with this skill, the code wins: read it and follow it.

## The file

- **Path:** `content/blog/<YYYY>/<slug>.md`. `<YYYY>` is the year of `pubDatetime`. **Not** `source/blog/`: that is a tracked legacy copy from the old Astro site and is not rendered.
- **URL:** `/blog/<YYYY>/<slug>`, taken from the path. The filename is the URL, so pick the slug for search: lowercase, hyphenated, the words a reader would type (`uptime-kuma-docker-compose-telegram-alerts`), no dates or filler.
- **Frontmatter**, in this order (schema in `content.config.ts`):

```yaml
---
title: "Monitor Your Homelab with Uptime Kuma and Telegram Alerts"
author: "arizmuajianisan"
pubDatetime: 2026-12-07            # date-only is fine; set to the real publish date when flipping draft
description: "How I run Uptime Kuma with Docker Compose to watch my homelab, and get a Telegram message the moment a service goes down."
featured: false
draft: true                        # new posts always start as drafts
tags:
  - monitoring
  - linux
  - docker                         # Systems 1 (linux) beats Infrastructure 0.5 (docker): lands on Systems
# ogImage: "/images/blog/<slug>/cover.webp"   # only once the image exists
---
```

- `description`: 120–160 characters, says what the reader gets, first person is fine. It is the search snippet and the social card text.
- `draft: true` until the owner says publish. In production, drafts are left out of lists, tags and RSS, and the post page returns 404; in `pnpm dev` they show.

## Tags and the station

The post's station is computed by `stationFor()` in `app/utils/stations.ts`: each tag matching a station's `tags` list scores 1 (`docker` and `self-hosted` score 0.5), the highest score wins, **a tie goes to the station listed first** in `stations` (Software, Infrastructure, Network, Systems, Hardware & IoT, Leadership), and **no match falls back to Software**.

1. Decide which station the post belongs to (Software, Infrastructure, Network, Systems, Hardware & IoT, Leadership).
2. Choose tags so the intended station scores **strictly more** than every station listed before it (a tie loses to the earlier one). Write the score out: `docker` + `self-hosted` + `monitoring` is Infrastructure 1.0, Systems 0, so the post lands on Infrastructure even though it's about monitoring.
3. Reuse existing tags before inventing new ones. Frontmatter tags only, with counts:
   ```bash
   for f in content/blog/*/*.md; do awk 'NR>1&&/^---/{exit} /^  - /' "$f"; done | tr A-Z a-z | sort | uniq -c | sort -rn
   ```
   A new tag becomes a `/posts?tag=` filter with one post in it. Exception: the post's main subject (e.g. `portainer`) may be a new tag, because people search for it. At most one new tag; 3–5 tags total.
4. If the right station needs a tag it doesn't list yet (e.g. `monitoring` for Systems), say so to the owner and propose adding it to `stations.ts` in the same PR. Don't silently leave the post on the wrong station.

## Images

- Put them in `public/images/blog/<slug>/` with descriptive filenames (`dashboard.webp`, `telegram-alert.webp`). This per-post folder is the convention from now on; older posts have flat `/images/<file>.jpg` and stay as they are.
- Prefer `.webp`. If a converter is installed (`cwebp -q 80 in.png -o out.webp`, or `magick in.png -quality 80 out.webp`), convert; if not, keep the PNG/JPG and tell the owner. Don't block on it.
- Reference from the site root, without `public/`: `![Uptime Kuma dashboard showing six homelab monitors](/images/blog/<slug>/dashboard.webp)`. Astro's `@/assets/...` syntax does not work.
- Alt text describes what the image shows, not "screenshot".
- `{.screenshot}` caps width at 300px: use it only for phone screenshots.
- Images the owner hasn't supplied yet: leave the reference commented out (`<!-- ![...](...) -->`) so the build doesn't link a missing file.

## Starter body

When the owner will write the body later, scaffold headings with one-line HTML-comment notes, following PRODUCT.md: **the answer first** (a search visitor wants the working fix), then the steps, then the honest notes. A good default shape:

```markdown
<!-- One or two sentences: the problem, and what this post gets you. -->

## What you need

## Step 1: ...

## Step 2: ...

## What I'd do differently   <!-- or: Problems I hit -->
```

- No `#` H1 in the body: the page already renders `title` as the H1. Start at `##`.
- Don't write a "What is X" encyclopedia section or a "Conclusion" heading.
- Don't fill in the body with invented experience. Placeholders only, unless the owner gave the content.

## Voice and brand (from PRODUCT.md)

First person, plain, short declarative sentences, concrete over adjectives, honest about problems, no hype. **Never name the employer:** say "a Japanese manufacturer". No newsletter or "follow me" CTAs.

## Shipping

Follow CONTRIBUTING.md. `main` is protected.

```bash
git checkout main && git pull
git checkout -b content/<short-slug>
# create the post (+ images)
pnpm run lint && pnpm run typecheck && pnpm run build
git add content/blog/<YYYY>/<slug>.md          # + public/images/blog/<slug>/ only if it has files (an empty path makes git add fail)
git commit -m "content(blog): draft <topic>"      # publishing later: "content(blog): publish <topic>"
git push -u origin content/<short-slug>
gh pr create --base main --title "content(blog): draft <topic>" --body "..."
```

## Common mistakes

| Mistake | Fix |
|---|---|
| File in `source/blog/` | `content/blog/<YYYY>/` |
| Year folder doesn't match `pubDatetime` | Same year in both |
| Only new tags, so the post falls back to Software | At least one tag from the intended station |
| `# Title` in the body | Start at `##` |
| `ogImage` pointing at an image that doesn't exist | Leave it commented until the file is there |
| Moving or renaming a published post | Don't: the URL is public. Edit in place |
| Draft published in a later year than its folder | Before first publish, move it to the new year folder with the new date; it has no public URL yet |
