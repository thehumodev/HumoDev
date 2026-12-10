// Generates the 1200×630 link-preview thumbnails in public/og/.
//
// Not part of `npm run build`: the images are committed, so the build needs
// no browser. Re-run after changing a page's headline or the brand look:
//
//   node scripts/generate-og-images.mjs
//
// Needs Playwright with Chromium available (`npx playwright install chromium`
// on a fresh machine). Each card is plain HTML rendered with the site's own
// self-hosted fonts, gradients and images, then saved as a JPEG — JPEG keeps
// gradient/photo cards small (WhatsApp skips preview images above ~300KB).

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = resolve(import.meta.dirname, '..');
const PUBLIC = resolve(ROOT, 'public');
const OUT = resolve(PUBLIC, 'og');
const asset = (p) => pathToFileURL(resolve(PUBLIC, p.replace(/^\//, ''))).href;

// Mirrors the gradients exported by the homepage service sections.
const GRADIENT = {
	launch: 'radial-gradient(77.88% 109.3% at 50% 100%, #160FFD 1%, #D0CFFE 100%)',
	scale: 'radial-gradient(93.36% 131.01% at 50% 93.42%, #004C21 1%, #CCFFE2 100%)',
	evolve: 'radial-gradient(114% 159.98% at 50% 93.42%, #4C1200 1%, #FFD8CC 100%)',
};

const BASE_CSS = `
@font-face { font-family: 'Poppins'; font-weight: 400; src: url('${asset('fonts/woff2/Poppins-400.woff2')}'); }
@font-face { font-family: 'Poppins'; font-weight: 500; src: url('${asset('fonts/woff2/Poppins-500.woff2')}'); }
@font-face { font-family: 'Instrument Serif'; font-style: italic; src: url('${asset('fonts/woff2/InstrumentSerif-400-italic.woff2')}'); }
@font-face { font-family: 'Instrument Serif'; font-style: normal; src: url('${asset('fonts/woff2/InstrumentSerif-400.woff2')}'); }
@font-face { font-family: 'Mono'; font-weight: 500; src: url('${asset('fonts/woff2/SplineSansMono-500.woff2')}'); }
@font-face { font-family: 'Mono'; font-weight: 600; src: url('${asset('fonts/woff2/SplineSansMono-600.woff2')}'); }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; }
body { background: #0e0e0e; color: #fff; font-family: 'Poppins', sans-serif; overflow: hidden; position: relative; -webkit-font-smoothing: antialiased; }
.logo { position: absolute; top: 52px; left: 64px; height: 30px; }
.domain { position: absolute; bottom: 48px; left: 64px; font-family: 'Mono'; font-weight: 500; font-size: 20px; letter-spacing: 0.04em; color: rgba(255,255,255,0.75); }
.eyebrow { font-family: 'Mono'; font-size: 22px; text-transform: uppercase; letter-spacing: 0.04em; color: #acacac; }
.eyebrow b { font-weight: 600; color: #fff; margin-left: 14px; }
.serif { font-family: 'Instrument Serif', serif; font-weight: 400; letter-spacing: -0.04em; }
.italic { font-style: italic; }
.center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 26px; padding: 0 90px; }
.sub { font-size: 26px; line-height: 1.4; color: rgba(255,255,255,0.85); letter-spacing: -0.02em; max-width: 860px; }
`;

// Case study copy and gradients come from the same file the pages render.
const { caseStudies } = JSON.parse(readFileSync(resolve(ROOT, 'src/content/work.json'), 'utf8'));
const study = (slug) => caseStudies.find((c) => c.slug === slug);
const typo = (s) => s.replace(/'/g, '\u2019');

const logo = `<img class="logo" src="${asset('assets/icons/HumoLogo.svg')}" alt="">`;
const domain = (text = 'humodev.com') => `<div class="domain">${text}</div>`;

const serviceCard = (key, title, sub) => `
<style>body { background: ${GRADIENT[key]}; } .eyebrow { color: rgba(255,255,255,0.9); }</style>
${logo}
<div class="center" style="gap: 10px; padding-bottom: 20px;">
	<div class="eyebrow">Services</div>
	<div class="serif italic" style="font-size: 230px; line-height: 1.05;">${title}</div>
	<div class="sub" style="font-weight: 500; color: #fff;">${sub}</div>
</div>
${domain()}`;

const CARDS = {
	home: `
<style>
.hands { position: absolute; left: 0; right: 0; bottom: -70px; display: flex; justify-content: center; gap: 30px; opacity: 0.95; }
.hands img { width: 560px; }
.hands img:first-child { margin-top: 40px; }
.title { font-size: 92px; font-weight: 500; letter-spacing: -0.06em; line-height: 1; }
.build { background: linear-gradient(90deg, #454545 0%, #a2a2a2 100%); -webkit-background-clip: text; color: transparent; }
</style>
${logo}
<div class="hands"><img src="${asset('assets/images/leftHand.webp')}"><img src="${asset('assets/images/rightHand.webp')}"></div>
<div class="center" style="justify-content: flex-start; padding-top: 150px; gap: 22px;">
	<div class="title"><span class="build">Build</span> forward, <span class="serif italic" style="font-size: 102px; letter-spacing: -0.04em;">together.</span></div>
	<div class="sub">Websites, apps and MVPs for startup founders worldwide.</div>
</div>`,

	about: `
${logo}
<div class="center">
	<div class="eyebrow">About<b>HUMO</b></div>
	<div class="serif" style="font-size: 150px; line-height: 1;">Built with <span class="italic">Purpose</span></div>
	<div class="sub">From idea to impact, we craft digital experiences where design, technology, and strategy work as one.</div>
</div>
${domain()}`,

	services: `
<style>
.pills { display: flex; gap: 22px; margin-top: 18px; }
.pill { width: 250px; height: 120px; border-radius: 22px; display: flex; align-items: center; justify-content: center; font-family: 'Instrument Serif'; font-style: italic; font-size: 64px; letter-spacing: -0.03em; }
</style>
${logo}
<div class="center">
	<div class="eyebrow">Services<b>HUMO</b></div>
	<div class="serif" style="font-size: 104px; line-height: 1.02;">From ideas to <span class="italic">impact, together.</span></div>
	<div class="pills">
		<div class="pill" style="background: ${GRADIENT.launch}">Launch</div>
		<div class="pill" style="background: ${GRADIENT.scale}">Scale</div>
		<div class="pill" style="background: ${GRADIENT.evolve}">Evolve</div>
	</div>
</div>
${domain()}`,

	launch: serviceCard('launch', 'Launch', 'MVP as a Service. Ship in weeks, not months.'),
	scale: serviceCard('scale', 'Scale', 'Web &amp; mobile apps, product design and branding.'),
	evolve: serviceCard('evolve', 'Evolve', 'AI integration and automation for your product. Coming soon.'),

	team: `
<style>
.photos { position: absolute; right: 64px; top: 118px; display: flex; gap: 18px; }
.photo { width: 178px; display: flex; flex-direction: column; gap: 12px; }
.photo img { width: 178px; height: 222px; object-fit: cover; border-radius: 18px; }
.photo span { font-size: 21px; font-weight: 500; text-align: center; letter-spacing: -0.02em; }
.photo small { font-family: 'Mono'; font-size: 14px; color: #acacac; text-align: center; text-transform: uppercase; margin-top: -6px; }
</style>
${logo}
<div style="position: absolute; left: 64px; top: 196px; width: 440px; display: flex; flex-direction: column; gap: 22px;">
	<div class="eyebrow">Team<b>HUMO</b></div>
	<div class="serif" style="font-size: 84px; line-height: 0.98;">Three Founders, <span class="italic">one Vision</span></div>
</div>
<div class="photos">
	<div class="photo"><img src="${asset('assets/images/umarQasim.webp')}"><span>Umar Quasim</span><small>Co-Founder · CEO</small></div>
	<div class="photo"><img src="${asset('assets/images/omarKhan.webp')}"><span>Omar Khan</span><small>Co-Founder · COO</small></div>
	<div class="photo"><img src="${asset('assets/images/mayankKumar.webp')}"><span>Mayank Kumar</span><small>Co-Founder · CTO</small></div>
</div>
${domain()}`,

	contact: `
<style>
.card { position: absolute; left: 130px; right: 130px; top: 120px; height: 390px; border-radius: 44px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; text-align: center; }
.card img { position: absolute; inset: 0; width: 100%; height: 100%; transform: scaleY(-1); z-index: 0; }
.card > :not(img) { position: relative; z-index: 1; }
.btn { background: rgba(14,14,14,0.85); border-radius: 40px; padding: 14px 34px; font-size: 26px; font-weight: 500; }
</style>
${logo}
<div class="card">
	<img src="${asset('assets/images/contactBg.png')}">
	<div class="eyebrow" style="color: #fff;">Contact<b>HUMO</b></div>
	<div style="font-size: 62px; font-weight: 500; line-height: 1.12; letter-spacing: -0.04em; max-width: 760px;">Ready to turn your vision into reality?</div>
	<div class="btn">hello@humodev.com</div>
</div>
${domain()}`,
};

// Case study cards: text on the left, the project's own visual on the right.
const caseCard = (slug, visual) => {
	const c = study(slug);
	return `
<style>
body { background: #0e0e0e; }
.panel { position: absolute; top: 0; right: 0; bottom: 0; width: 560px; background: ${c.gradient}; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; }
.text { position: absolute; left: 64px; top: 150px; width: 520px; display: flex; flex-direction: column; gap: 22px; }
.name { font-size: ${c.name.length > 12 ? 64 : 92}px; font-weight: 500; letter-spacing: -0.06em; line-height: 1; }
.summary { font-size: 23px; line-height: 1.42; color: rgba(255,255,255,0.8); letter-spacing: -0.02em; }
</style>
${logo}
<div class="text">
	<div class="eyebrow">Case study<b>${c.sector}</b></div>
	<div class="name">${typo(c.name)}</div>
	<div class="summary">${c.summary}</div>
</div>
<div class="panel">${visual}</div>
${domain()}`;
};

CARDS['work'] = `
<style>
.tiles { display: flex; gap: 22px; margin-top: 18px; }
.tile { width: 270px; height: 130px; border-radius: 22px; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 500; letter-spacing: -0.04em; padding: 0 18px; line-height: 1.05; }
</style>
${logo}
<div class="center">
	<div class="eyebrow">Work<b>HUMO</b></div>
	<div class="serif" style="font-size: 132px; line-height: 1;">Selected <span class="italic">work</span></div>
	<div class="tiles">${caseStudies.map((c) => `<div class="tile" style="background: ${c.gradient}">${typo(c.name)}</div>`).join('')}</div>
</div>
${domain()}`;

CARDS['work-ayaans-motion-academy'] = caseCard(
	'ayaans-motion-academy',
	`<img src="${asset('assets/images/macFrame.webp')}" style="width: 640px; margin-right: -180px; margin-bottom: 0;">`,
);
CARDS['work-resense'] = caseCard(
	'resense',
	`<img src="${asset('assets/images/work/resense-hero.webp')}" style="width: 620px; margin-bottom: 70px; margin-right: -160px; border-radius: 14px; box-shadow: 0 24px 60px rgba(0,0,0,0.35);">`,
);
CARDS['work-nook'] = caseCard(
	'nook',
	`<div class="serif italic" style="align-self: center; font-size: 62px; line-height: 1.04; text-align: center; padding: 0 56px; letter-spacing: -0.02em;">${study('nook').tagline}</div>`,
);

// `node scripts/generate-og-images.mjs work` renders only cards whose name
// starts with "work", leaving the other committed images untouched.
const only = process.argv[2];
for (const name of Object.keys(CARDS)) if (only && !name.startsWith(only)) delete CARDS[name];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
// Cards are loaded from a file:// page — a page set from a string has an
// opaque origin and can't load the file:// fonts and images.
const tmp = mkdtempSync(resolve(tmpdir(), 'humo-og-'));
for (const [name, body] of Object.entries(CARDS)) {
	const html = resolve(tmp, `${name}.html`);
	writeFileSync(html, `<!doctype html><html><head><style>${BASE_CSS}</style></head><body>${body}</body></html>`);
	await page.goto(pathToFileURL(html).href, { waitUntil: 'load' });
	await page.evaluate(() => document.fonts.ready);
	const file = resolve(OUT, `${name}.jpg`);
	await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
	console.log(`og: wrote public/og/${name}.jpg`);
}
await browser.close();
rmSync(tmp, { recursive: true, force: true });
