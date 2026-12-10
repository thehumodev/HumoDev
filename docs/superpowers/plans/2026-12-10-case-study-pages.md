# Case Study Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/work` and three case study pages (Ayaan's Motion Academy, ReSense, Nook) on humodev.com, fully indexable, with every case-study link on the site pointing at them.

**Architecture:** One JSON content file (`src/content/work.json`) is the single source for the copy. The React pages render it, and the SEO build script derives crawler copy, structured data and llms text from it. The case study page is one data-driven template that scrolls normally with Lenis, like the About page. The `/work` index is a second small page. Both are lazy route chunks.

**Tech Stack:** Vite 5, React 18, react-router 7, SCSS modules, framer-motion, Lenis. The existing `scripts/build-seo-pages.mjs` and `scripts/generate-og-images.mjs`. Unit tests use Node's built-in `node:test` (Node 22), with no new dependencies. Browser checks use the preinstalled Playwright (`require('playwright')`), run from the scratchpad and not added to `package.json`.

**Spec:** `docs/superpowers/specs/2026-12-10-case-studies-design.md`

## Global Constraints

- No em dashes (U+2014) anywhere in copy, titles, alt text, JSON or comments that ship. Also avoid en dashes (U+2013) in copy; use "to".
- No invented content. Every claim traces to the spec's "Content per project" facts or the Nook source list in Task 1.
- Nook: no pricing, plans, credits, market size, competitors, go-to-market, launch platform or vendor names.
- Product names are spelled exactly `ReSense` and `Nook`. Ayaan's is `Ayaan's Motion Academy`, with a straight apostrophe in data and a typographic apostrophe allowed only in rendered headings.
- No new npm dependencies.
- Minimum text size is 12px. Touch targets are at least 24px on `(pointer: coarse)`. No horizontal overflow from 320px to 2560px wide.
- Don't touch the deck pages' scroll behaviour (`useDeckSectionScroll`, `_deck.scss`).
- Work only on branch `claude/funny-cray-q5wvdj`. Never push to `main` without the owner's explicit go-ahead in chat.

## Review Focus

1. **Unknown slug** `/work/foo`: it must not crash or render an empty template. It redirects to `/work` (`<Navigate replace>`), the same way `/services/foo` falls back. *Test in Task 2.*
2. **Direct load or refresh on `/work/resense/` (trailing slash)** on Vercel must serve the ReSense static HTML and card, not the homepage. *Covered by the build script's rewrite check plus a test in Task 4.*
3. **Coming from a deck page**: going from `/` to `/work/...` must start at the top with Lenis working, and going back to `/` must not inherit a scroll lock. *Browser check in Task 3.*
4. **Narrow phones (320×568) with the long ReSense strips**: images scale down inside the column and never cause sideways scroll. *Audit in Task 6.*
5. **The "Next case study" loop**: the last project links back to the first, never to itself. *Test in Task 1.*

---

### Task 1: Content file, types and optimised images

**Files:**
- Create: `src/content/work.json`
- Create: `src/content/work.ts`
- Create: `public/assets/images/work/*.webp`
- Create: `tests/work-content.test.mjs`
- Modify: `package.json` (add `"test": "node --test tests/"`)

**Interfaces:**
- Produces (in `src/content/work.ts`):
  ```ts
  export type CaseStudyFact = { label: 'Client' | 'Services' | 'Status' | 'Result'; value: string };
  export type CaseStudyImage = { src: string; alt: string; width: number; height: number };
  export type CaseStudy = {
    slug: 'ayaans-motion-academy' | 'resense' | 'nook';
    name: string;            // "Ayaan's Motion Academy" | "ReSense" | "Nook"
    sector: string;          // "Education" | "AI · Relationships" | "AI · Productivity"
    status: 'Completed' | 'In development';
    summary: string;         // one sentence, used as subhead, card text and SEO description seed
    facts: CaseStudyFact[];  // facts we don't have are omitted
    gradient: string;        // CSS background value
    hero: { kind: 'device' | 'strip' | 'type'; image?: CaseStudyImage };
    challenge: string[];     // paragraphs
    whatWeDid: { intro: string; items: string[] };
    gallery: (CaseStudyImage & { caption?: string })[]; // 0 to 4
    result: { figure?: string; figureLabel?: string; text: string[] };
  };
  export const caseStudies: CaseStudy[];                 // order: ayaans-motion-academy, resense, nook
  export function getCaseStudy(slug: string): CaseStudy | undefined;
  export function nextCaseStudy(slug: string): CaseStudy; // loops; never returns the same slug
  ```
- `work.json` shape is `{ "caseStudies": CaseStudy[] }`. Tasks 4 and 5 read it from Node.

- [ ] **Step 1: Write the failing tests** in `tests/work-content.test.mjs` (they read `src/content/work.json` with `fs`):
  - `has exactly three case studies in order`: slugs deep-equal `['ayaans-motion-academy','resense','nook']`.
  - `no em or en dashes anywhere`: `JSON.stringify(json)` matches neither `/\u2014/` nor `/\u2013/`.
  - `names are spelled as the owner set them`: the names are `"Ayaan's Motion Academy"`, `'ReSense'` and `'Nook'`. No string in the file matches `/\bResense\b|Re:Sense|Nook\.ai/`.
  - `nook copy has no business data`: the Nook entry stringified does not match `/pric|\$|₹|credit|market|\bTAM\b|competitor|go-to-market|windows 1\d|windows-first|\bmac\b|macos|openai|anthropic|deepgram/i` ("private windows" is allowed: it is part of the trust copy).
  - `statuses`: Ayaan is `'Completed'`; ReSense and Nook are `'In development'`. Only Ayaan has `result.figure`.
  - `every image file exists and dimensions are set`: each `hero.image` and `gallery[]` `src` exists under `public/`, and `width` and `height` are positive integers.
  - `nook has no images`: `hero.kind === 'type'` and `gallery.length === 0`.
  - `next loops and never self-links`: re-implement nothing. Import the order from JSON and assert that `(i + 1) % 3` maps ayaans→resense→nook→ayaans. This mirrors what `nextCaseStudy` must do.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL (the file is missing).
- [ ] **Step 3: Prepare the images** with Python Pillow (`python3 -I`), reading from `/tmp/claude-0/-home-user-HumoDev/af601b9f-9755-5f05-b27b-f37230c9d2e2/images/` and writing WebP at quality 82 to `public/assets/images/work/`. Use these crop boxes (left, top, right, bottom in source pixels). Check each crop by viewing it, and nudge it so no frame is cut and no annotation shows:
  - `resense-onboarding.webp`: from `19.webp`, (47, 47, 1953, 458). Eleven new onboarding and sign-in screens.
  - `resense-insights.webp`: from `19.webp`, (47, 505, 1386, 906). Insights, patterns, new analysis and failure states.
  - `resense-hero.webp`: from `19.webp`, (238, 47, 997, 458). Four onboarding screens; used as the hero strip.
  - `resense-import.webp`: from `18.webp`, (606, 873, 1520, 1197). The chat import flow, no notes.
  - `resense-old.webp`: a row built from four old screens, `5.png`, `8.png`, `9.png` and `10.png` (people list, health detail, coach, trends; check by viewing). Scale each to 390px wide, place them 24px apart on `#0d0d0d`, 32px padding.
  - `ayaan-desktop.webp`: from `21.webp`, (0, 0, 2000, 520). The top row of desktop pages.
  - `ayaan-batches.webp`: from `21.webp`, (680, 550, 2000, 861). The batch pages.
  - `ayaan-mobile.webp`: from `22.webp`, (0, 385, 1669, 1460). The mobile pages.
  - The Ayaan hero reuses `/assets/images/macFrame.webp` (`kind: 'device'`). Read its real size with Pillow for `width` and `height`.
  - Don't use `20.webp` (the 346px-wide component sheet is too small to read) or `23.webp`.
- [ ] **Step 4: Write `src/content/work.json`.** Use only these facts:
  - *Ayaan's*:
    - The client is a coaching institute in Ranchi, Jharkhand. HUMO did the branding, design and development.
    - The site showed courses and batches (Foundation, Star, Scholar, Lakshya, Rankers and Target, for 11th grade, 12th grade and droppers), faculty, achievers, contact and admission enquiries, on desktop and mobile.
    - With no ads, search alone brought in about 30 to 40 students.
    - Use `figure: "30 to 40"` and `figureLabel: "students from search alone, with no ads"`.
    - Write the result in the past tense. Don't say the site is offline; just give no link.
  - *ReSense*:
    - It is an AI relationship coach that reads a conversation the user chooses to share and helps them understand its patterns.
    - HUMO did the research, branding, brand guidelines and a full UI overhaul.
    - The challenge: the existing UI didn't suit its users and had no consistent style and no brand guidelines.
    - The new screens show onboarding, sign in, a guided WhatsApp export and import, relationship context, the analysis states (analysing, not enough context, failure), insights, and patterns explored one at a time. The new pattern overview says "rather than reducing them to one rating", while the old app scored relationships out of 100.
    - The new UI also comes with a component library: actions, inputs, choice controls, containers, feedback, chat and navigation.
    - Result: the new brand, guidelines and redesigned app are delivered, and the product is in development.
  - *Nook*:
    - It is a private desktop assistant built on a context layer. It understands what you're working on, keeps a private and searchable memory of it on your device, and sends only the minimal slice needed for reasoning.
    - You ask it by voice. It answers in short spoken replies, takes light actions (paste, open, copy), and hands the relevant context to the AI tool you already use, so you never re-explain your work.
    - Trust and control: you can pause capture, block apps or sites, see and delete what it remembers, and it never captures payment, banking or private windows.
    - The tagline is "Your AI already knows what you are working on."
    - HUMO did the design, branding and development, and gave product advisory. The Services fact reads "Design, branding, development, product advisory".
    - Result: in development, with no figures.
  - Gradients: Ayaan uses `PROJECT_GRADIENT` from `projectSection.tsx` (copy the string). ReSense uses `radial-gradient(93% 131% at 50% 93%, #7A0E45 0%, #F3D9E5 100%)`. Nook uses `radial-gradient(93% 131% at 50% 93%, #1E1B16 0%, #C9C2B2 100%)`.
- [ ] **Step 5: Write `src/content/work.ts`**, which imports `./work.json` and exports the Interfaces above. `nextCaseStudy` uses `caseStudies[(i + 1) % caseStudies.length]`.
- [ ] **Step 6: Run** `npm test` and expect PASS. Then run `npx tsc --noEmit` and expect no errors.
- [ ] **Step 7: Commit:** `git add src/content public/assets/images/work tests package.json && git commit -m "Case study content and images"`

### Task 2: Case study page and /work index

**Files:**
- Create: `src/pages/workPage/workPage.tsx`, `workPage.module.scss`, `index.ts` (the `/work` index)
- Create: `src/pages/caseStudyPage/caseStudyPage.tsx`, `caseStudyPage.module.scss`, `index.ts`
- Modify: `src/app.tsx` (two lazy routes, plus both chunks in `prefetchRoutes()`)

**Interfaces:**
- Consumes `caseStudies`, `getCaseStudy` and `nextCaseStudy` from `@/content/work` (if the `@` alias doesn't cover `src/content`, use a relative path).
- Produces the routes `<Route path="/work" element={<WorkPage/>}/>` and `<Route path="/work/:slug" element={<CaseStudyPage/>}/>`, and the exports `WorkPage` and `CaseStudyPage`.

- [ ] **Step 1: Write the browser check** `/tmp/claude-0/s/190490818562/scratchpad/work-check.cjs`. It takes `BASE` (default `http://localhost:4173`) and asserts:
  - Each of the 3 slugs shows exactly one `h1` equal to the case study's `name`. The facts show as a `<dl>`, and the "Next case study" link's `href` is `/work/<next slug>`.
  - `/work` shows an `h1` and 3 links to `/work/<slug>`.
  - `/work/foo` ends at path `/work`.
  - The CTA "Tell us what you're building" opens the contact flow, using the same handler as the footer (`useOpenContact`).
  - On 320×568 and 1440×900, `document.documentElement.scrollWidth <= innerWidth`.
- [ ] **Step 2: Run** `npm run build && npx vite preview --port 4173 --strictPort &`, then `node work-check.cjs`. Expected: FAIL (no routes).
- [ ] **Step 3: Build `CaseStudyPage`** with the structure from spec section "Page structure", items 1 to 14, in that order:
  - Lenis setup and `window.scrollTo(0,0)` as in `aboutPage.tsx`. `<Navbar frosted instant />` and `<Footer />` as in the About page.
  - A breadcrumb `<nav aria-label="Breadcrumb">`. The eyebrow is `CASE STUDY · {sector}`, uppercase, in Spline Sans Mono.
  - Facts go in a `<dl>`. Hero by kind:
    - `device`: the macFrame image on the gradient.
    - `strip`: the image on the gradient, `width:100%`, `height:auto`.
    - `type`: the tagline set large in Instrument Serif on the gradient. For Nook, use the tagline string, kept as a constant in the page keyed by slug or as an optional `tagline` field added to the type and JSON. Pick one and keep the Task 1 tests passing.
  - Gallery images use `loading="lazy"` with explicit `width` and `height`.
  - The result figure is shown only if present.
  - The next card and CTA use the existing `Button`.
  - An unknown slug returns `<Navigate to="/work" replace />`.
- [ ] **Step 4: Build `WorkPage`**: an eyebrow "WORK", the `h1` "Selected work", one intro sentence, and one card per case study (gradient, name, sector, status, summary, link), then the same CTA block and Footer.
- [ ] **Step 5: Add both lazy routes** and their `prefetchRoutes()` imports to `src/app.tsx`.
- [ ] **Step 6: Run** the build, preview and `work-check.cjs`. Expected: all PASS. Also run `npm run lint`, which must pass with 0 warnings.
- [ ] **Step 7: Commit:** `git commit -m "Case study page and /work index"`

### Task 3: Point site links at /work

**Files:**
- Modify: `src/pages/homepage/sections/projectSection/projectSection.tsx` (CTA and description)
- Modify: `src/components/footer/footer.tsx:49` (`{ label: 'Case Studies', to: '/work' }`)
- Modify: `src/common/navbar/navbar.tsx:208,275` (`navigate('/work')`, `go('/work')`)

- [ ] **Step 1: Extend `work-check.cjs`:**
  - On `/`, after the intro, the project slide's CTA has `href="/work/ayaans-motion-academy"`, its text is "Read the case study", and it contains no `img[alt="Medium"]`.
  - The footer "Case Studies" link has `href="/work"`.
  - Clicking navbar PROJECTS (desktop at 1440 wide, and in the mobile menu at 390 wide) lands on `/work`.
  - Going from `/` to the Ayaan case study puts `scrollY` at 0. A wheel event then scrolls the page, so `scrollY > 0` within 1s.
  - Pressing back to `/` shows the deck: the hero `h1` is visible and wheel-paging still works.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Make the edits:**
  - The CTA becomes a `<motion.a>` with `href="/work/ayaans-motion-academy"` that SPA-navigates on plain left-click, using the same pattern as `footer.tsx` `renderLink`.
  - Remove `MediumLogo` and its import of `mediumLogo.webp` only if nothing else uses it. Keep the arrow.
  - The new description is `work.json`'s Ayaan `summary`.
- [ ] **Step 4: Run** the check again. Expected: PASS.
- [ ] **Step 5: Commit:** `git commit -m "Link projects, footer and home slide to case studies"`

### Task 4: SEO, structured data and Vercel rewrites

**Files:**
- Modify: `src/seo/pages.json` (4 entries)
- Modify: `scripts/build-seo-pages.mjs`
- Modify: `vercel.json` (8 rewrites)
- Create: `tests/seo-build.test.mjs`

**Interfaces:**
- `pages.json` entries:
  - `{ path:'/work', name:'Work', title, description, ogImage:'/og/work.jpg', ogImageAlt }`
  - `{ path:'/work/<slug>', name:<case study name>, parent:'/work', title, description, ogImage:'/og/work-<slug>.jpg', ogImageAlt }`
  - Titles follow the house style `"<Name>: <what> | HUMO"`, are under 60 characters, and use no dashes.
- The build script reads `src/content/work.json`. For any page whose path starts with `/work`, it doesn't require a `content.json` entry. It builds the crawler copy instead:
  - `h1` is the name.
  - The sections are summary, facts, "The challenge", "What we did" (as a list), "The result" and the next link.
  - `/work` gets the intro plus `links` to each case study.

- [ ] **Step 1: Write the failing tests** in `tests/seo-build.test.mjs`. They run after `npm run build` and read `dist/`:
  - For each of the 4 paths, `dist/<path>/index.html` exists. Its `<title>` equals the `pages.json` title. The canonical is `https://humodev.com<path>`. `og:image` ends with the page's `ogImage`. The file contains the `h1` text inside `.seo-prerender`.
  - Each case study's JSON-LD `@graph` has a `CreativeWork` with `name` = the case study name, `creator.@id` = `https://humodev.com/#organization`, and `about` = `{ '@type': 'Organization', name: <name> }`. It also has a `BreadcrumbList` of 3 items: Home, Work, then the case study.
  - The `/work` graph has `@type: 'CollectionPage'` and an `ItemList` with 3 `ListItem` URLs in content order.
  - `dist/sitemap.xml` has all 4 URLs. `dist/llms.txt` has a `## Work` section listing the 3 case studies.
  - No file under `dist/work` contains `\u2014`.
- [ ] **Step 2: Run** `npm run build`. Expected: the build throws `vercel.json needs ...` or `content.json has no entry`, which counts as the failing state.
- [ ] **Step 3: Make the changes:**
  - Add the `pages.json` entries and the 8 `vercel.json` rewrites (each path with and without a trailing slash, placed before the SPA fallback).
  - Build script:
    - Read `work.json` and derive the content for `/work*` as above.
    - Set `schemaType` to `'CollectionPage'` for `/work` and `'WebPage'` for case studies.
    - Push the `CreativeWork` node with `image` = the og image URL. Push the `ItemList` node for `/work`.
    - Add `'/work'` to `NAV` and a `## Work` section to `llms.txt`.
- [ ] **Step 4: Run** `npm run build && npm test`. Expected: PASS. In the browser, check that SPA navigation to a case study updates `document.title` (`usePageMeta` reads `pages.json`, so this needs no code change).
- [ ] **Step 5: Commit:** `git commit -m "SEO pages, structured data and rewrites for case studies"`

### Task 5: Share thumbnails

**Files:**
- Modify: `scripts/generate-og-images.mjs` (4 entries in `CARDS`)
- Create: `public/og/work.jpg`, `public/og/work-ayaans-motion-academy.jpg`, `public/og/work-resense.jpg`, `public/og/work-nook.jpg`

- [ ] **Step 1: Add 4 `CARDS` entries** in the existing card style. Use the eyebrow "CASE STUDY", the name as the title, the summary or tagline as the subtitle, and the project gradient. The ReSense card may show `resense-hero.webp`, and Ayaan's the macFrame. The `/work` card reads "Selected work".
- [ ] **Step 2: Run** `node scripts/generate-og-images.mjs`. Expected: the 4 files are 1200×630, each under 150 KB (check with Pillow). Look at each one: no overlapping or clipped text.
- [ ] **Step 3: Run** `npm run build && npm test`. Expected: PASS.
- [ ] **Step 4: Commit:** `git commit -m "Share thumbnails for case studies"`

### Task 6: Responsive audit, owner copy review, preview deploy

- [ ] **Step 1:** Add `{ name:'work', url:'/work', kind:'scroll' }` and the 3 case study URLs to `PAGES` in `/tmp/claude-0/s/190490818562/scratchpad/audit/run.js`. Run `node run.js work-audit "" "work"` against the preview, then `node aggregate.js work-audit`. Expected: zero findings for clipped text, unreachable text, offscreen, tiny text and tap targets, across all 18 viewports.
- [ ] **Step 2:** Fix any findings in the page SCSS, then re-run until clean. Commit `"Case study responsive fixes"`, only if there were fixes.
- [ ] **Step 3:** Push the branch (`git push -u origin claude/funny-cray-q5wvdj`). Get the Vercel preview URL with `mcp__Vercel__list_deployments` (project `prj_tvtkVpL4vvCs79PsmrMg9VeOLju6`, team `team_I7oKai3JZyMn8N2HvH1jYmlj`). Check `/work/resense/` (trailing slash) with `web_fetch_vercel_url`: its title must be the ReSense title.
- [ ] **Step 4:** Send the owner the preview links and the full copy of each page, then **stop and wait for copy approval**. Apply their edits, then re-run `npm test` and the audit.
- [ ] **Step 5:** Ask the owner for permission to merge to `main` and deploy. Only after a yes: fast-forward merge to `main`, push, and verify the 4 live URLs return the right titles and thumbnails.

### Task 7: Medium import guide

**Files:**
- Create: `docs/medium-case-studies.md`

- [ ] **Step 1:** Write a short guide:
  - For each case study, use Medium's *Import a story* with the live URL. That sets the canonical link to humodev.com.
  - Suggested Medium tags per story (from the sector and services).
  - Add a closing line linking to `https://humodev.com/contact`.
  - Once Ayaan's Medium post exists, the owner sends the URL. We can then add it as a secondary link on the home slide, which is a follow-up and not part of this plan.
  - No em dashes.
- [ ] **Step 2:** Commit `"Medium import guide for case studies"`, and push with the Task 6 merge if that's already approved; otherwise push to the branch.
