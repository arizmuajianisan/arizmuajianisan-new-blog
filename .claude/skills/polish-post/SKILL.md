---
name: polish-post
description: Use when reviewing, proofreading, editing, or giving a final pass to a blog post in this repo, before publishing it, before flipping draft to false, or when the owner asks whether a post is ready.
---

# Polish Post

## Overview

A review here checks a post against this blog's own rules (schema, station, brand, voice) as well as general writing quality. Generic advice like "match the tone of your other posts" is not a finding: cite the rule and the line.

## Output shape

0. **Status line**: draft or live. Live = `draft: false` and the file is on `origin/main` (`git fetch -q && git log origin/main -- <file>`). If the owner said "before I publish" but it's live, say so first.
1. **Blockers** (numbered): only findings from the sections marked *Blocker* below. Each: line number, quoted snippet, exact fix.
2. **Improvements** (numbered): everything else. Same format.
3. **Checks passed**: one line listing what you checked and found fine, including what you did not check (e.g. external links not fetched).
4. **Verdict**: one line. Draft: "Ready to publish" or "Not ready: fix blockers 1–N". Live: "Live page OK" or "Fix on the live page: blockers 1–N".

Suggest fixes; don't apply them unless asked. Never invent experience, numbers, or results for the owner: if a claim needs evidence, ask for it.

## Checklist

**Brand (PRODUCT.md): Blocker**
- The employer is named, or identifiable from a product name, internal system, or colleague's name → "a Japanese manufacturer".
- Testimonials, metrics, client logos, or press that the owner didn't supply.
- Newsletter, subscribe, or "follow me" CTAs.

**Voice (PRODUCT.md): Improvement, except a promise the post doesn't keep, which is a Blocker**
- First person, plain, short declarative sentences, concrete specifics over adjectives, honest about problems.
- Spelling, grammar, and product capitalization (Python, PyPI, Docker, GitHub): batch them into one Improvement with before → after pairs.
- Flag hype words with the replacement: "ridiculously easy", "game-changer", "seamless", "100% guaranteed". Ask what concretely happened instead.
- **The answer first:** a search reader should reach the working fix without scrolling through background. Flag long preambles.
- Promises the post doesn't keep ("I'll show you how" followed by just links).

**Frontmatter: Blocker if the schema in `content.config.ts` rejects it or a referenced file is missing; Improvement otherwise**
- Schema-required: `title`, `author`, `pubDatetime`, `description`. House style: `draft` and `featured` written out explicitly.
- House SEO rule: `title` around 50–65 characters with the main keyword early, no clickbait punctuation. Changing a title is safe on a live post (the URL comes from the filename).
- `featured: true` puts the post on the homepage featured list: question it if the post is thin; never change it without the owner.
- House SEO rule: `description` is 120–160 characters (count them), doesn't repeat the title, and says what the reader gets.
- `ogImage`, if set, points at a file that exists under `public/`.
- **Publishing a draft:** `pubDatetime` should become the real publish date, and its year must still match the `content/blog/<YYYY>/` folder. If the year changes, the file moves folders: fine for an unpublished draft, never for a published post (public URL).
- **Already published post** (`draft: false` and in git history on `main`): don't suggest changing the slug, folder, or date.

**Station and tags (`app/utils/stations.ts`): Improvement**
- Compute the station with `stationFor()`'s rule: 1 point per matching tag, 0.5 for `docker`/`self-hosted`, highest wins, a tie goes to the station listed first, no match falls back to Software. Show the scores, say where it lands and whether that's right for the topic.
- Tags used by no other post (count 1 below, the post itself included) and not listed in `stations.ts`: suggest an existing tag where one fits. Tags in a station's list are fine even with count 1.
  ```bash
  for f in content/blog/*/*.md; do awk 'NR>1&&/^---/{exit} /^  - /' "$f"; done | tr A-Z a-z | sort | uniq -c | sort -rn
  ```
- Other posts or drafts on the same topic (`grep -ril "<main keyword>" content/blog`): suggest linking, merging, or deleting the stale one.

**Structure and Markdown: Blocker for an H1 in the body, a missing image file, or a broken internal link; Improvement otherwise**
- No `#` H1 in the body (the page renders `title` as H1); headings start at `##` and don't skip levels.
- Every fenced code block names its language (`bash`, `yaml`, `powershell`...).
- Prerequisites stated: every tool a command needs (`uv`, `docker compose`, `gh`...) is named before its first use, ideally with an install link.
- Commands are copy-pasteable: no `$` prompts mixed into blocks meant to be copied, placeholders clearly marked (`<your-domain>`), secrets removed.
- Images use `/images/...` (not `public/`, not `@/assets/`), have descriptive alt text, and the files exist.
- Links: internal links use `/blog/<YYYY>/<slug>` and the target file exists; suggest linking related posts on this blog where they genuinely help. Don't fetch external links unless asked; list them under "not checked".

**Build check, when the verdict would be "Ready"**
Run `pnpm run lint && pnpm run typecheck && pnpm run build` and report the result. Lint doesn't read Markdown; a post with bad frontmatter fails only the build.

## Common mistakes

| Mistake | Fix |
|---|---|
| "Make sure the tone matches your other posts" | Quote the sentence, name the PRODUCT.md rule, give the rewrite |
| Missing the employer check because the name isn't there literally | Also check product names, internal tools, people |
| Suggesting a new date on a published post | Only drafts get a new date |
| Writing the missing section for the owner | Ask for the facts; offer to draft it from them |
