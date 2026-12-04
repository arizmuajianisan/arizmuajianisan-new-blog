---
version: 1
slug: "app-pages-index-vue"
primary_target: "app/pages/index.vue"
related_targets: ["app/layouts/default.vue","app/pages/posts/index.vue","app/pages/blog/[...slug].vue","app/pages/showcase/index.vue","app/pages/about.vue"]
---

# Surface brief: whole site redesign (home leads)

Scope: home (Persuade), posts archive + article (Read), showcase index + entry, about, shared layout. One world across all.
Audience: recruiters/hiring managers skimming ~60s; practitioners landing on one post from search.
Takeaway: breadth across the stack, hands-on, from a lead tech who still codes.
Proof: real work case studies from About (superapp/ERP, Docker+Jenkins CI/CD, Zabbix monitoring, ESP32 OTA jig controller), posts, BizTrip. No metrics, testimonials, or employer name.
Primary action: contact (email primary, LinkedIn secondary); addresses are config values the user fills (`app.config.ts` contact). Until filled, fall back to GitHub.

## Direction contract

THESIS: The site is a plant floor laid out by visual control. Each discipline is a station on one line, and every post or project is a part that came off that station. It refuses the dark developer portfolio with a terminal card and neon accent, and also its editorial cream-serif opposite.

OWN-WORLD: The ground is sealed concrete (green-grey in light mode, a night-shift floor in dark mode). Zones are divided by safety-yellow lane tape, with black text on yellow only. Station numerals are stenciled in a condensed stencil face, and headings use a condensed industrial grotesk. Andon lamps (green = running, off = idle) mark status, and one red is reserved for what's live now. One stroke weight everywhere. Every post and project uses one label grid: station, title, year, read time. Panels are flat, with no shadows or glass.

STORY: The visitor sees six stations side by side and understands the range at a glance. They open a station's case study or posts as proof, then use Contact.

FIRST VIEWPORT: The header zone has the name in a large condensed face, a one-line role ("Lead tech at a Japanese manufacturer. Still writes the code."), and Contact as a yellow-taped primary button. Below it is the floor plan, a six-station row split by yellow lanes: Software, Infrastructure, Network, Systems, Hardware & IoT, Leadership. Each station shows its stencil number, andon lamp, the work done there, and a post count. The red "live" tag marks the latest post.

FORM: Plant Floor, position 4 of my ordered list (datasheet, rail line diagram, engineering drawing, plant floor signage, Japanese modernist identity, kanban traveler, PCB). seed:b3e3ea7051644f2b. Signature interaction: hovering or focusing a station lights its andon lamp and runs its lane highlight down to its parts. On /posts, the station filter is a row of the same stations.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Raises: sneaker box (one label grid for every card), raku (one hot colour reserved for "live now"), arcade CRT (one floor module, nothing off-grid), VU bridge (identical stations, none featured), rubber-hose (one stroke weight).

Unresolved: contact addresses (user to fill); expanded case-study write-ups (user to supply; build uses About facts only).
