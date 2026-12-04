# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **Practitioners arriving from search.** Developers, self-hosters, and sysadmins with a specific problem (Docker timezones, Cloudflare Tunnel, GRUB dual-boot, Traefik deployment, conda env paths) who want a fix that works. They scan, copy commands, and leave unless something earns a second click.
- **People evaluating Ariz professionally.** Peers, industry contacts, and potential collaborators who want to know who he is and whether he can do the work. They read About and Showcase, and they treat the posts as proof of hands-on practice.

The job of the site is to serve the first group well, then turn that usefulness into credibility with the second.

## Product Purpose

The personal and professional blog of Ariz Muajianisan. It publishes practical guides and notes on software, self-hosting, DevOps, and the tools he uses at work, plus a showcase of things he has built. It succeeds when a search visitor gets a working answer and comes away knowing that a lead tech wrote it.

## Positioning

Ariz is a lead tech at a Japanese manufacturer, with more than eleven years there, who still writes code. He leads technology and digitalization (a superapp/ERP), manages infrastructure and IT support (Docker, Jenkins, Zabbix, CI/CD), leads hardware development, and started an ESP32-based IoT jig controller with OTA updates that the group company adopted. The writing comes from running real systems in a factory and a homelab, not from tutorials. Every page should present him as a **lead tech who still codes**. The homepage currently says "software developer · self-hoster · tinkerer", which is out of step with About and should be aligned with it.

## Operating Context

- Readers mostly arrive on a single post from search, often on desktop, often mid-task with a terminal open.
- Posts are long-form technical Markdown with code blocks, commands, and screenshots.
- Routes: `/` (home: hero, skills/stack, featured posts), `/posts` (archive with live search and `?tag=` filtering), `/blog/<year>/<slug>` (articles), `/showcase` plus entries, `/about`, `/rss.xml`, `/sitemap.xml`.

## Capabilities and Constraints

- Nuxt 4, Nuxt UI v4, Tailwind CSS v4, @nuxt/content v3 (Markdown under `content/`), @nuxtjs/seo, @vueuse/motion.
- Fully prerendered and deployed to Cloudflare Workers. There is no runtime database and no runtime OG image generation, so OG images are static.
- Light and dark themes, both supported.
- Drafts (`draft: true`) appear in dev only.
- **English only.** No bilingual or Indonesian content is planned.
- **Showcase will grow.** BizTrip is the first entry, more projects are coming, and the layout must scale past one item.
- **No newsletter, subscription, or social-growth CTAs.**

## Brand Commitments

- Name: Ariz Muajianisan (domain `arizmuajianisan.com`).
- **The employer is never named.** Refer to it only as "a Japanese manufacturer" or "a Japanese manufacturing company".
- Voice, taken from the existing About page and posts: first person, plain, short declarative sentences, concrete specifics over adjectives, honest about problems ("a problem we had made ourselves"). No hype.
- Assets: `public/favicon.svg`, `public/images/arizmuajianisan-og.jpg`.

## Evidence on Hand

- About 20 published posts from 2024–2026 under `content/blog/`.
- Showcase: BizTrip (`content/showcase/biztrip.md`), with a live URL, a public repo, and screenshots under `public/images/showcase/biztrip/`.
- Career facts on the About page (`app/pages/about.vue`).
- There are no testimonials, client logos, metrics, or press. Do not fabricate any.

## Product Principles

1. **The answer first.** A search visitor should reach the working fix without friction. Credibility comes from usefulness, not self-promotion.
2. **Practice is the proof.** The site shows real systems (factory, homelab, shipped apps) instead of making claims about skill.
3. **One identity everywhere.** A lead tech who still codes, consistently across home, About, posts, and Showcase.
4. **Quiet and honest.** No growth funnels or inflated claims, and the employer stays unnamed.
5. **Built to grow.** Posts and showcase entries will keep accumulating, so structures must hold up as they do.

## Accessibility & Inclusion

No product-specific requirement was established. Code blocks and long-form reading must stay legible in both themes.
