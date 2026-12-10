# Case study pages: design

Date: 2026-12-10
Status: waiting for the owner's approval (owner answers of 2026-12-10 folded in)

## Why

HUMO wants startup founders worldwide to find it when they look for someone to build a website, an app or an AI feature, and to trust it once they land. Right now the site claims a lot and shows very little proof. The homepage has one project slide (Ayaan's Motion Academy) whose "Read Case study on Medium" button goes nowhere (`href="#"`), and the footer's "Case Studies" link has no target.

Case studies give founders that proof. They also give search engines and AI answer engines real pages about real work to rank and quote. Order agreed with the owner: **publish on humodev.com first, then republish on Medium** with a canonical link pointing back to the site, so the site keeps the search credit.

## Goals

- One page per project at `/work/<slug>`, plus a `/work` index that lists them.
- First three projects: Ayaan's Motion Academy, ReSense, Nook.
- Every page tells a founder, in under a minute: who the client was, what HUMO did, and what came of it.
- Each page is fully indexable: its own title, description, share thumbnail, structured data, and crawler copy, the same way the existing pages work.
- The text converts cleanly into a Medium post.
- Every link to case studies on the site goes somewhere real.

## Non-goals

- Innovura Developers. Left out until the owner sends details and the client agrees.
- A CMS. Content lives in the repo like the rest of the site.
- A blog, filters, tags or search on `/work`. Three projects don't need them.
- Publishing to Medium automatically. Medium gets a manual import (see "Medium" below).

## Anti-goals (would make this a failure even if it works)

- **Invented content.** No made-up numbers, quotes, timelines, testimonials or "challenge" text. Every claim must trace back to something the owner said or wrote. Where we have nothing, the section is left out, not padded.
- **Leaking Nook's internal business data.** Nook's Notion holds pricing, market size and competitor notes. None of that goes on a public page.
- **Em dashes** anywhere in the copy, titles or alt text. The owner dislikes them.
- **Breaking the deck pages.** Home, services, service detail and team use the section-locked deck scroll. Case study pages must not, and must not disturb those pages.

## Approaches considered

Shown to the owner as a canvas with three layouts (https://claude.ai/artifact/7NCakcxqG1HdyhgfkxDny2).

- **A. One long scrolling article per project (picked).** Title, facts strip, big screenshot, then challenge, what we did, gallery, result, next case study, call to action. Best for search and AI engines (one topic, one URL, real headings), reads well on phones, and maps one-to-one onto a Medium post. Plainer than the deck pages.
- **B. One section per screen, deck style.** Matches the homepage feel, but harder to read on phones, less text per screen for crawlers, and awkward to turn into a Medium post.
- **C. One `/work` page with expandable cards.** Fast to browse, but each project gets little room and no URL of its own to share or rank.

The owner picked **A**. A short `/work` index that links to each article is added on top, since the footer and navbar need a destination that lists everything.

## What gets built

### Routes

| Path | Page |
| --- | --- |
| `/work` | Index: short intro and one card per project |
| `/work/ayaans-motion-academy` | Case study |
| `/work/resense` | Case study |
| `/work/nook` | Case study |

`/work` is the builder's call on wording; it is short, reads naturally in a navbar, and is common for agencies. Unknown slugs under `/work/` fall through to the existing behaviour for unknown routes.

### Page structure (Option A, as on the canvas)

1. Navbar (frosted, instant, like the About page).
2. Breadcrumb: Work / project name.
3. Eyebrow: `CASE STUDY · <SECTOR>`.
4. H1: project name.
5. One-sentence summary.
6. Facts strip: Client, Services, Status, Result. A fact we don't have is dropped, not filled.
7. Hero image in a device or browser frame on the project's gradient.
8. "The challenge": what was wrong or missing before HUMO.
9. "What we did": short intro and a bullet list of the work.
10. Gallery: 2 to 4 more images, when we have them.
11. "The result": the outcome, with a large figure only where a real figure exists.
12. "Next case study" card linking to the next project (looping).
13. Call to action: "Ready to build yours?" with the existing contact flow.
14. Footer.

The page scrolls normally with Lenis, like `aboutPage.tsx` and `founderAccordsPage.tsx`. It uses the existing type, colour and button components and the existing breakpoints in `src/styles/variables.scss`, and follows the visual language on the canvas (black background, Instrument Serif headings, Poppins body, Spline Sans Mono eyebrows, the Launch and Scale gradients).

### Content per project (facts we have)

**Ayaan's Motion Academy** (status: completed; the site is no longer online)
- Client: a coaching institute in Ranchi, Jharkhand. Sector: Education.
- HUMO did the whole thing: branding, design and development.
- The site shows the institute's courses and batches, and students can apply for admission through it.
- Result: with no ads, search traffic alone brought in about 30 to 40 students.
- Images: existing `macFrame.webp` / `iPhoneFrame.png` assets, a screenshot of the earlier site (https://thehumodev.github.io/AyaanMotionAcademy/, no longer maintained), and frames from the Figma file (gjLLu5nmRiqjfGBu0opdty).
- The site is no longer online (owner, 2026-12-10). The Status fact reads "Completed" and the page has no outbound link. The result is told in the past tense: while it ran, search alone brought in about 30 to 40 students.
- Owner-supplied Figma overviews: the full desktop page set (home, about, faculty, batches, each batch page, contact, policies), the full mobile page set, and component work (testimonials, faculty profile card, batch cards, logo animation).

**ReSense** (status: in development; spelled "ReSense" everywhere, per the owner)
- An AI relationship coach that analyses a user's chats and scores the health of each relationship.
- HUMO did the branding and a full UI overhaul: research, design and brand guidelines.
- Challenge, from the owner: the existing UI didn't suit its users, had no consistent style and no brand guidelines.
- Images: 14 screenshots of the old UI (sign in, people list with health scores, health detail, coach chat, trends, plans, settings and more) for a before view. For the after view, owner-supplied Figma overviews of the new UI: onboarding and sign-in (11 screens), conversation insights and the new-analysis flow (7 screens), the chat-import flow, and the component library (actions, inputs, choice controls, containers, feedback, chat, navigation).
- Result: not launched, so no outcome numbers. The result section describes what was delivered (new brand, guidelines, redesigned app) and says it is in development.
- Nothing needs to be kept private (owner confirmed).

**Nook** (status: in development; spelled "Nook", per the owner)
- A local-first context layer that sits between a person and the AI tools they already use. Tagline from the Notion: "Your AI already knows what you are working on."
- HUMO did development, design, branding and advisory council work.
- Source: the owner's Notion pages. Product description only; no pricing, market size, competitors or go-to-market plans.
- Result: not launched; same treatment as ReSense.
- No visuals exist yet: the hero is typographic on the brand gradient, and there is no gallery.
- Nothing needs to be kept private (owner confirmed), but the internal business data above stays out anyway because it isn't case study material.

All final copy is drafted from these facts and shown to the owner before it ships.

### Links that change

- Homepage project slide (`src/pages/homepage/sections/projectSection/projectSection.tsx`): the button goes to `/work/ayaans-motion-academy` and reads "Read the case study" with the Medium logo removed. Once the Medium post exists, a secondary Medium link can be added there.
- The homepage slide's description is replaced with a true line drawn from the case study (the current text is generic).
- Footer "Case Studies" goes to `/work`.
- Navbar "PROJECTS" (desktop and mobile menu) goes to `/work` instead of `/#projects`.

### SEO, GEO, AEO

Same system as the existing pages:
- An entry per route in `src/seo/pages.json` (title, description, share image and alt text) and `src/seo/content.json` (H1, sections and crawler copy).
- `scripts/build-seo-pages.mjs` writes static HTML for each new route, adds them to `sitemap.xml`, `llms.txt` and `llms-full.txt`. Structured data: `CreativeWork` (or `Article`) for each case study, with HUMO as creator and the client as `about`; `CollectionPage` with an `ItemList` for `/work`; breadcrumbs on all four.
- `vercel.json` gets explicit rewrites for the four routes, with and without trailing slash, like the existing ones.
- `scripts/generate-og-images.mjs` gets four new 1200×630 share cards in the existing style.
- `usePageMeta` picks up the new routes for in-app navigation.

### Medium

After the site pages are live: for each case study, a Medium-ready version of the same story (same headings, images, a closing link to humodev.com), imported with Medium's "Import a story" tool from the live URL so Medium sets the canonical link to humodev.com. The build delivers the step-by-step instructions; the owner does the import on their account.

## Constraints

- Vite + React 18, react-router 7, SCSS modules, framer-motion, Lenis, all already in the project. No new dependencies needed.
- Route-level code splitting: the case study pages are a lazy chunk added to `prefetchRoutes()`, like the other pages.
- Must pass the same responsive bar as the rest of the site: no clipped or unreachable text, 12px minimum text, 24px minimum tap targets on touch, at the 18 viewports used in the last audit (320px wide phones to 1536px desktops).
- Images are optimised (WebP or compressed JPEG, width-appropriate sources, lazy-loaded below the fold) so the pages stay fast.
- Pushes to `main` deploy to production on Vercel; nothing goes to `main` without the owner's go-ahead.

## Image notes

The owner's Figma overviews arrived as whole-canvas exports about 2000px wide, so each single screen inside them is only 150 to 190px wide. They are used as **wide strips** (a row of screens shown across the content column, where they are sharp enough), not cropped to single screens. The Ayaan hero uses the existing high-resolution `macFrame.webp` and `iPhoneFrame.png`. The ReSense hero is a crop of three or four new screens from the onboarding row; if the owner later exports a few key screens at 2x, those replace the crop. Overview frames that carry review notes or annotations are not used.

The source files live in this session's temporary folders, so the first build step copies the ones used into `public/assets/images/work/` (optimised WebP) before anything else.

## Inputs still needed from the owner

- Approval of the drafted copy for each page before it ships.
- Optional: 2x exports of three or four key ReSense screens for a sharper hero.

## Calls made while writing this (owner can override)

- **ReSense and Nook are client projects.** The owner introduced both as new HUMO clients. The Client fact is the product's name; there is no separate company or founder name on the page.
- **Sectors for the eyebrow:** Education (Ayaan), AI · Relationships (ReSense), AI · Productivity (Nook).
- **Nook source material** is the owner's Notion workspace: search Notion for "Nook" (pages such as "Nook MVP Plan", "Nook Interface and Interaction Model", "Nook Security and Privacy Model", "Nook Technical Layer"). Use product, interface and privacy material only; skip "Nook Business Model" and "Nook Go-to-Market Plan".
- **"Advisory council work"** for Nook is listed as "Product advisory" in the Services fact, without further claims.

## Left to the builder

- Component breakdown, file names, and whether the three pages share one data-driven template (expected: yes, one template plus a content file).
- Exact spacing, sizes and motion, within the existing design language.
- Exact gradient per project, and the order of projects on `/work` and in "Next case study".
- How the `/work` cards look, within the same visual language.
