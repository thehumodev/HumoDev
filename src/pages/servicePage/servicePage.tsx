import { motion } from 'framer-motion';
import {
	Fragment,
	MouseEvent as ReactMouseEvent,
	ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { Navbar } from '@/common';
import { Button, Footer } from '@/components';
import { useOpenContact } from '@/hooks';
import { ContactSection } from '@/pages/homepage/sections';
import { getNavbarTintFromGradient } from '@/utils';
import classes from './servicePage.module.scss';

type FeatureData = {
	label: string;
	title: string;
	titleSize: number;
	titleLineHeight: string;
	description: ReactNode;
	descriptionWidth: string;
	gradient: string;
};

type CapabilityItem = { title: string; description: string };

type CapabilitiesData = {
	items: CapabilityItem[];
	comingSoon?: boolean;
};

type MetadataPhrase = {
	text: string;
	/** Seconds of silence between the previous phrase's last word and this phrase's first word. */
	gapBefore?: number;
};

type MetadataBlock = {
	label: string;
	/** Phrases animate word-by-word; `gapBefore` inserts a pause before the phrase without
	 *  forcing a visible line break. Text wraps naturally at the paragraph's max-width. */
	phrases: MetadataPhrase[];
};

type MetadataData = {
	builtFor: MetadataBlock;
	timeline: MetadataBlock;
};

type EngagementCta = { label: string; href: string };

type EngagementCard = {
	eyebrow: string;
	title: string;
	titleItalic?: boolean;
	description: string;
	primaryCta: EngagementCta;
	secondaryCta?: EngagementCta;
	/** Visual emphasis — white border + subtle gradient accent. */
	highlighted?: boolean;
};

type EngagementModelsData = {
	eyebrow: string;
	heading: string;
	cards: EngagementCard[];
};

type WhyItem = {
	title: string;
	description: string;
};

type WhyHumoData = {
	eyebrow: string;
	heading: string;
	items: WhyItem[];
};

type FitColumnData = {
	label: string;
	items: string[];
};

type FitCheckData = {
	eyebrow: string;
	heading: string;
	forYou: FitColumnData;
	notForYou: FitColumnData;
};

type ServiceData = {
	title: string;
	tagline: string;
	taglineItalic?: boolean;
	taglineWidth: string;
	feature: FeatureData;
	capabilities: CapabilitiesData;
	metadata?: MetadataData;
	// Optional second service block (feature + capabilities + metadata) rendered
	// after the first metadata. Only services with a second offering populate
	// these — currently just Scale (Product Development → Branding & Strategy).
	feature2?: FeatureData;
	capabilities2?: CapabilitiesData;
	metadata2?: MetadataData;
	engagementModels?: EngagementModelsData;
	whyHumo?: WhyHumoData;
	fitCheck?: FitCheckData;
};

const SERVICES: Record<string, ServiceData> = {
	launch: {
		title: 'Launch',
		tagline: 'Built for founders who move fast',
		// Fallback value; the actual rendered width is controlled by
		// `.tagline_launch` in the SCSS module which overrides with a
		// viewport-driven responsive ladder.
		taglineWidth: '25%',
		feature: {
			label: 'MVP as a Service',
			title: 'MaaS',
			titleSize: 200,
			titleLineHeight: '110%',
			description: (
				<>
					Validate <em>fast</em>, ship with <em>confidence</em> and build a foundation that scales with
					you.
				</>
			),
			// Fixed pixel width capped at parent width — keeps the line
			// breaks identical across viewports (28% of parent would
			// reflow every time the viewport changed). Tuned to 560px
			// so the wrap matches the design: "Validate fast, ship with
			// confidence" / "and build a foundation that" / "scales with
			// you." Below ~600px viewport the container shrinks
			// naturally and the wrap adapts; above that it's stable.
			descriptionWidth: 'min(560px, 100%)',
			gradient: 'radial-gradient(60.15% 76.37% at 50% 57.64%, #160FFD 1.44%, #D0CFFE 98.08%)',
		},
		capabilities: {
			items: [
				{
					title: 'Product Strategy',
					description: 'Shape the vision, scope the build, and move with clarity from day one.',
				},
				{
					title: 'Product Design',
					description: "Every screen is intentional. Every flow is felt before it's seen.",
				},
				{
					title: 'Development',
					description: 'Crafted to ship fast and architected to grow without a rebuild.',
				},
				{
					title: 'QA & Testing',
					description: 'We don\u2019t ship until it\u2019s right and we define what \u201cright\u201d means together.',
				},
			],
		},
		metadata: {
			builtFor: {
				label: 'Built for',
				phrases: [
					{ text: 'Early-stage founders, pre-seed to Seed' },
					{ text: 'teams, and established companies', gapBefore: 0.15 },
					{ text: 'launching new products.', gapBefore: 0.15 },
				],
			},
			timeline: {
				label: 'Timeline',
				phrases: [{ text: 'Ship in weeks,' }, { text: 'not in months.', gapBefore: 0.5 }],
			},
		},
		engagementModels: {
			eyebrow: 'Engagement Model',
			heading: 'Two ways to engage with HUMO',
			cards: [
				{
					eyebrow: 'Direct Build',
					title: 'Project Based',
					description:
						'Bring a brief. HUMO scopes, designs, and builds your MVP end to end. Fixed price, full ownership.',
					primaryCta: { label: 'Start a Project', href: '/contact' },
				},
				{
					eyebrow: 'HPP',
					title: 'HUMO Partners Program',
					titleItalic: true,
					description:
						'HUMO backs your idea with time, craft, and a full team. You compensate us only when it starts working, through equity or revenue share.',
					primaryCta: { label: 'Apply for HPP', href: '/contact' },
					secondaryCta: { label: 'See how it works', href: '#' },
					highlighted: true,
				},
			],
		},
		whyHumo: {
			eyebrow: 'Why HUMO',
			heading: 'Built different. On purpose.',
			items: [
				{
					title: 'Weeks, Not Months.',
					description:
						'Knowing exactly what to build is what makes us fast. Not cutting scope. Not cutting corners.',
				},
				{
					title: 'Integrated Team',
					description:
						'No handoffs between strategy, design, and dev, one focused team, one vision.',
				},
				{
					title: 'Built to Evolve',
					description:
						"MVPs designed to grow into platforms, not prototypes you'll need to rebuild.",
				},
			],
		},
		fitCheck: {
			eyebrow: 'Right Fit',
			heading: 'Not for everyone. Maybe for you.',
			forYou: {
				label: 'For you',
				items: [
					'Pre-revenue or early stage',
					'You need a partner, not a contractor',
					'Equity feels like the right trade',
					'You decide fast and commit',
				],
			},
			notForYou: {
				label: 'Not for you',
				items: [
					'You need a quick turnaround site',
					"You won't share upside under any terms",
					"You haven't defined what you're building",
					'You prefer traditional billing',
				],
			},
		},
	},
	scale: {
		title: 'Scale',
		tagline: 'For businesses ready to build what lasts.',
		taglineWidth: '23%',
		feature: {
			label: 'Product',
			title: 'Product Development',
			titleSize: 128,
			titleLineHeight: '86%',
			description:
				'From complex web platforms to cross-platform mobile apps, built with craft, shipped with precision, and engineered to hold up as you grow.',
			descriptionWidth: '50%',
			gradient: 'radial-gradient(55.16% 70.02% at 50% 50%, #004C21 1.44%, #CCFFE2 98.08%)',
		},
		capabilities: {
			items: [
				{
					title: 'Web Development',
					description:
						'Websites and web apps built for the real world fast, scalable, and designed to convert before a word is read.',
				},
				{
					title: 'Mobile Apps',
					description:
						'iOS, Android, and cross-platform built to feel native and hold up at every screen size, every load.',
				},
				{
					title: 'Product Design',
					description: 'Every interaction is considered. Every screen earns its place.',
				},
				{
					title: 'Design Systems',
					description:
						'A shared language between design and code so your product scales without losing consistency.',
				},
				{
					title: 'QA & Testing',
					description: 'We test like users, not like machines. Nothing ships until it holds.',
				},
			],
		},
		metadata: {
			builtFor: {
				label: 'Built for',
				phrases: [
					{ text: 'Seed-stage startups, funded teams,' },
					{ text: 'and established businesses launching', gapBefore: 0.15 },
					{ text: 'or rebuilding a core digital product.', gapBefore: 0.15 },
				],
			},
			timeline: {
				label: 'Timeline',
				phrases: [
					{ text: '8\u201320 weeks,' },
					{ text: 'depending on scope and complexity.', gapBefore: 0.5 },
				],
			},
		},
		feature2: {
			label: 'Brand',
			title: 'Branding & Strategy',
			titleSize: 128,
			titleLineHeight: '86%',
			description:
				'HUMO builds brands that mean something from the strategy that shapes your positioning to the identity that makes you instantly recognisable.',
			descriptionWidth: '50%',
			// Reuses the same Scale green gradient as the Product feature block above.
			gradient: 'radial-gradient(55.16% 70.02% at 50% 50%, #004C21 1.44%, #CCFFE2 98.08%)',
		},
		capabilities2: {
			items: [
				{
					title: 'Brand Strategy',
					description:
						"Know exactly who you are, who you're for, and what you stand for, before a single pixel is designed.",
				},
				{
					title: 'Visual Identity',
					description:
						'Walk into any room, digital or physical, and be recognised before anyone reads your name.',
				},
				{
					title: 'Brand Guidelines',
					description:
						"Your brand stays consistent at every touchpoint, no matter who's building it or where it shows up.",
				},
				{
					title: 'Brand Collateral',
					description:
						'Show up polished in every context, from a first pitch to a social post to a follow-up email.',
				},
			],
		},
		metadata2: {
			builtFor: {
				label: 'Built for',
				phrases: [
					{ text: 'Startups going to market for the first time,' },
					{ text: 'funded companies rebranding post-PMF,', gapBefore: 0.15 },
					{ text: 'and established businesses that have', gapBefore: 0.15 },
					{ text: 'outgrown their current identity.', gapBefore: 0.15 },
				],
			},
			timeline: {
				label: 'Timeline',
				phrases: [
					{ text: '6\u20138 weeks' },
					{ text: 'for a full identity system.', gapBefore: 0.3 },
				],
			},
		},
	},
	evolve: {
		title: 'Evolve',
		tagline: "Systems that work harder, so your team doesn't have to.",
		taglineItalic: true,
		// Fixed pixel width capped at parent — keeps the 2-line wrap
		// ("Systems that work harder, so / your team doesn't have to.")
		// stable across all viewports. Below ~900px viewport the
		// container shrinks naturally and the wrap adapts; above that
		// it's locked. `.tagline_evolve` only handles font-size at
		// mobile breakpoints — the width is fully controlled here.
		taglineWidth: 'min(630px, 100%)',
		feature: {
			label: 'Tech',
			title: 'Advanced Technology',
			titleSize: 128,
			titleLineHeight: '86%',
			description:
				'Your product works. Now make it think. HUMO integrates AI and automation into existing systems so your team does less of the repetitive and more of the irreplaceable.',
			// Fixed pixel width capped at parent — locks the 4-line wrap
			// ("Your product works. Now make it think." / "HUMO integrates
			// AI and automation into" / "existing systems so your team does
			// less of" / "the repetitive and more of the irreplaceable.")
			// across viewports. Below ~800px viewport the container shrinks
			// naturally and the text reflows; above that it's stable.
			descriptionWidth: 'min(760px, 100%)',
			gradient: 'radial-gradient(55.16% 70.02% at 50% 50%, #4C1200 1.44%, #FFD8CC 98.08%)',
		},
		capabilities: {
			comingSoon: true,
			items: [
				{
					title: 'AI Integration',
					description:
						'Embedding AI into existing products and workflows, from intelligent search to recommendation engines to generative features.',
				},
				{
					title: 'Business Process Automation',
					description: 'Mapping and automating the operational tasks that eat time without adding value.',
				},
				{
					title: 'Data Pipeline & Analytics',
					description:
						'Turning raw data into structured insight, so decisions are made on evidence, not instinct.',
				},
				{
					title: 'API Integrations & Connectors',
					description:
						'Connecting your product to the tools your team already uses, without rebuilding the stack.',
				},
			],
		},
		// Evolve skips the metadata block per the Figma spec.
	},
};

export type SectionType =
	| 'hero'
	| 'subHero'
	| 'featureTitle'
	| 'featureDesc'
	| 'capabilities'
	| 'metadata'
	| 'feature2Title'
	| 'feature2Desc'
	| 'capabilities2'
	| 'metadata2'
	| 'engagementModels'
	| 'whyHumo'
	| 'fitCheck'
	| 'contact';

const getSections = (service: ServiceData): SectionType[] => {
	const list: SectionType[] = ['hero', 'subHero', 'featureTitle', 'featureDesc', 'capabilities'];
	if (service.metadata) list.push('metadata');
	if (service.feature2) {
		list.push('feature2Title', 'feature2Desc');
		if (service.capabilities2) list.push('capabilities2');
		if (service.metadata2) list.push('metadata2');
	}
	if (service.engagementModels) list.push('engagementModels');
	if (service.whyHumo) list.push('whyHumo');
	if (service.fitCheck) list.push('fitCheck');
	list.push('contact');
	return list;
};

const WHEEL_THRESHOLD = 200;
const TOUCH_THRESHOLD = 100;
const FADE_OUT_MS = 250;
const BLACK_GAP_MS = 50;
const FADE_IN_MS = 175;
const RESET_MS = 90;

// Hero entrance is intentionally slowed down — first impression of the page
// should land gently rather than snap in.
const EYEBROW_DELAY = 0.25;
const TITLE_DELAY = 0.6;
const TAGLINE_DELAY = 0.15;
const FEATURE_LABEL_DELAY = 0.075;
const FEATURE_TITLE_DELAY = 0.2;
const FEATURE_DESC_DELAY = 0.3;
const CAPABILITIES_LABEL_DELAY = 0.075;
const CAPABILITIES_ITEM_BASE_DELAY = 0.175;
const CAPABILITIES_ITEM_STAGGER = 0.06;
// Metadata section has a tight, narrated cadence: labels animate as a unit;
// body text animates word-by-word with per-line gaps.
const METADATA_LABEL_DELAY = 0.075;
const METADATA_POST_LABEL_GAP = 0.25;
const METADATA_WORD_STAGGER = 0.06;
const METADATA_WORD_DURATION = 0.55;
const METADATA_BLOCK_GAP = 0.25;

const ENGAGEMENT_EYEBROW_DELAY = 0.075;
const ENGAGEMENT_HEADING_DELAY = 0.175;
const ENGAGEMENT_CARD_BASE_DELAY = 0.325;
const ENGAGEMENT_CARD_STAGGER = 0.1;
const ENGAGEMENT_DURATION = 0.4;

const WHY_EYEBROW_DELAY = 0.075;
const WHY_HEADING_DELAY = 0.175;
const WHY_CARD_BASE_DELAY = 0.325;
const WHY_CARD_STAGGER = 0.075;
const WHY_DURATION = 0.4;

const FIT_EYEBROW_DELAY = 0.075;
const FIT_HEADING_DELAY = 0.175;
const FIT_COLUMN_BASE_DELAY = 0.325;
const FIT_COLUMN_STAGGER = 0.09;
const FIT_DURATION = 0.4;

const EYEBROW_DURATION = 0.45;
const TITLE_DURATION = 0.8;
const TAGLINE_DURATION = 0.45;
const FEATURE_LABEL_DURATION = 0.3;
const FEATURE_TITLE_DURATION = 0.5;
const FEATURE_DESC_DURATION = 0.45;
const CAPABILITIES_DURATION = 0.4;
const EXIT_DURATION = 0.225;

const EASE = [0.22, 1, 0.36, 1] as const;

const init = { opacity: 0, y: 24, filter: 'blur(12px)' };
const anim = { opacity: 1, y: 0, filter: 'blur(0px)' };

type Phase = 'idle' | 'out' | 'in';

// Sections taller than the screen scroll inside themselves (see `.section` in
// the stylesheet); navigation input scrolls the active one to its end before
// moving the deck.
//
// After the section scrolls, a wheel stream must pause this long before it
// may move the deck — otherwise trackpad momentum that runs past the end of
// a section's content would carry straight on into the next section.
const INNER_SCROLL_SETTLE_MS = 300;
const ARROW_SCROLL_PX = 100;
const PAGE_SCROLL_RATIO = 0.85;

/** Can `el` scroll further in `dir` (1 = down, -1 = up)? */
const sectionRoom = (el: HTMLElement | null | undefined, dir: 1 | -1): el is HTMLElement => {
	if (!el) return false;
	return dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2;
};

/** WheelEvent delta in pixels, whatever its deltaMode. */
const wheelPx = (e: WheelEvent, el: HTMLElement): number =>
	e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * el.clientHeight : e.deltaY;

const formatCapabilityIndex = (i: number): string => `${String(i + 1).padStart(2, '0')} /`;

// Total entrance-animation duration (ms) for a given section type, computed
// from the same delay/duration constants used by the renderSection cases.
// Scroll input stays locked for at least this long after the section becomes
// active so users can't skip past it before the animation finishes. Per-slug
// content (capabilities item count, metadata word counts) is read off the
// service since those affect how long the staggered animations run.
const getEntranceMs = (type: SectionType, service: ServiceData): number => {
	switch (type) {
		case 'hero':
			return Math.max(EYEBROW_DELAY + EYEBROW_DURATION, TITLE_DELAY + TITLE_DURATION) * 1000;
		case 'subHero':
			return (TAGLINE_DELAY + TAGLINE_DURATION) * 1000;
		case 'featureTitle':
		case 'feature2Title':
			return (
				Math.max(
					FEATURE_LABEL_DELAY + FEATURE_LABEL_DURATION,
					FEATURE_TITLE_DELAY + FEATURE_TITLE_DURATION,
				) * 1000
			);
		case 'featureDesc':
		case 'feature2Desc':
			return (FEATURE_DESC_DELAY + FEATURE_DESC_DURATION) * 1000;
		case 'capabilities':
		case 'capabilities2': {
			const items =
				type === 'capabilities' ? service.capabilities.items : service.capabilities2?.items;
			const count = items?.length ?? 1;
			const lastItemEnd =
				CAPABILITIES_ITEM_BASE_DELAY +
				(count - 1) * CAPABILITIES_ITEM_STAGGER +
				CAPABILITIES_DURATION;
			const labelEnd = CAPABILITIES_LABEL_DELAY + CAPABILITIES_DURATION;
			return Math.max(labelEnd, lastItemEnd) * 1000;
		}
		case 'metadata':
		case 'metadata2': {
			const meta = type === 'metadata' ? service.metadata : service.metadata2;
			if (!meta) return 0;
			// Mirror the buildBlockTiming logic in renderSection: each block runs
			// label words → post-label gap → phrase words (with phrase gapBefore
			// inserted between phrases), and the timeline block starts after the
			// builtFor block plus METADATA_BLOCK_GAP. End time = last word's
			// delay + METADATA_WORD_DURATION.
			const endOfBlock = (block: MetadataBlock, startT: number) => {
				const labelWords = block.label.split(' ');
				let t = startT + labelWords.length * METADATA_WORD_STAGGER + METADATA_POST_LABEL_GAP;
				let lastDelay = startT + (labelWords.length - 1) * METADATA_WORD_STAGGER;
				block.phrases.forEach((phrase) => {
					t += phrase.gapBefore ?? 0;
					const words = phrase.text.split(' ');
					words.forEach((_, wIdx) => {
						lastDelay = Math.max(lastDelay, t + wIdx * METADATA_WORD_STAGGER);
					});
					t += words.length * METADATA_WORD_STAGGER;
				});
				return { lastDelay, blockEndT: t };
			};
			const { lastDelay: builtForLast, blockEndT: afterBuiltFor } = endOfBlock(
				meta.builtFor,
				METADATA_LABEL_DELAY,
			);
			const { lastDelay: timelineLast } = endOfBlock(
				meta.timeline,
				afterBuiltFor + METADATA_BLOCK_GAP,
			);
			return (Math.max(builtForLast, timelineLast) + METADATA_WORD_DURATION) * 1000;
		}
		case 'engagementModels': {
			const cards = service.engagementModels?.cards.length ?? 1;
			const last =
				ENGAGEMENT_CARD_BASE_DELAY + (cards - 1) * ENGAGEMENT_CARD_STAGGER + ENGAGEMENT_DURATION;
			return last * 1000;
		}
		case 'whyHumo': {
			const items = service.whyHumo?.items.length ?? 1;
			const last = WHY_CARD_BASE_DELAY + (items - 1) * WHY_CARD_STAGGER + WHY_DURATION;
			return last * 1000;
		}
		case 'fitCheck': {
			// Two columns (forYou + notForYou) — last column lands at idx 1.
			const last = FIT_COLUMN_BASE_DELAY + 1 * FIT_COLUMN_STAGGER + FIT_DURATION;
			return last * 1000;
		}
		case 'contact':
			// ContactSection's last animation: button at delay 1.5s + duration 0.5s.
			return 2000;
		default:
			return 0;
	}
};

export function ServicePage() {
	const { slug } = useParams();
	const location = useLocation();
	const openContact = useOpenContact();
	const service = slug ? SERVICES[slug] : undefined;
	const sections: SectionType[] = service ? getSections(service) : [];

	// Engagement CTAs keep a real href so middle-click and cmd-click still open
	// a tab, but a plain left-click routes through the SPA instead of reloading.
	// Contact destinations go via useOpenContact so every contact CTA on the
	// site stays a single edit away from moving. Mirrors footer.tsx.
	const handleCtaClick = useCallback(
		(href: string) => (e: ReactMouseEvent<HTMLAnchorElement>) => {
			if (href !== '/contact') return; // '#' placeholders keep their no-op
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
			e.preventDefault();
			openContact();
		},
		[openContact],
	);

	// Footer links can request a specific section via the URL hash
	// (/services/launch#engagementModels) — the page opens directly on it.
	// Hash (not router state) so new-tab opens and direct loads work too.
	const requestedSection = location.hash ? location.hash.slice(1) : undefined;
	const requestedIndex = requestedSection ? sections.indexOf(requestedSection as SectionType) : -1;
	const startIndex = requestedIndex >= 0 ? requestedIndex : 0;

	// Keep the current section count in a ref so the wheel/key/touch handlers
	// (attached once) always read the correct value when the slug changes.
	const sectionCountRef = useRef(sections.length);
	sectionCountRef.current = sections.length;

	const [active, setActive] = useState(startIndex);
	// Initial phase 'in' (not 'idle') keeps scroll locked while the first
	// section's entrance animation plays. The slug effect schedules the
	// transition to 'idle' after the appropriate duration.
	const [phase, setPhase] = useState<Phase>('in');
	// Section indices already activated and left. On revisit the section
	// snaps to its final state instead of replaying the entrance cascade.
	// Reset on slug change (different service = different animation set)
	// and on a full page reload.
	const [seen, setSeen] = useState<Set<number>>(() => new Set());

	const accumulatorRef = useRef(0);
	const resetTimeoutRef = useRef<number | null>(null);
	const touchStartRef = useRef<number | null>(null);
	// Per-section DOM nodes — the scroll containers for in-section scrolling.
	const sectionElsRef = useRef<(HTMLDivElement | null)[]>([]);
	// Time of the last wheel event that scrolled inside a section (or was held
	// back after one) — see INNER_SCROLL_SETTLE_MS.
	const innerWheelAtRef = useRef(0);
	// Current touch gesture: decided on its first move. 'inner' scrolls the
	// active section; 'deck' moves between sections.
	const touchGestureRef = useRef<null | 'inner' | 'deck'>(null);
	// For an 'inner' gesture that started outside the section (e.g. on the
	// fixed navbar), native scrolling would move the document instead, so the
	// section is scrolled by hand from where it started.
	const touchManualRef = useRef<{ el: HTMLElement; startTop: number } | null>(null);
	const activeRef = useRef(active);
	const phaseRef = useRef(phase);
	// Mirrors `seen` so goTo (empty-deps useCallback) always reads the
	// current set when deciding scroll-lock duration for the next section.
	const seenRef = useRef<Set<number>>(new Set());
	// Ids of goTo's in-flight transition timeouts. A section jump (footer link)
	// resets phase/active outside goTo; without clearing these, an orphaned
	// setPhase('idle') from the interrupted transition would unlock scrolling
	// in the middle of the new section's entrance animation.
	const transitionTimersRef = useRef<number[]>([]);
	// Track the previously handled slug/location so the reset effect can tell
	// "switched service" (full reset) from "same-slug section jump" (jump, keep
	// seen-set) from unrelated location changes like the placeholder '#' CTAs
	// pushing a hash entry (leave the page alone).
	const prevSlugRef = useRef<string | undefined>(undefined);
	const prevKeyRef = useRef<string | undefined>(undefined);

	// Ref-mirroring so the wheel/key/touch handlers (attached once, [goTo] dep)
	// always see the latest values. Without these, sections/service captured in
	// closure would be stale after slug change.
	const sectionsRef = useRef(sections);
	sectionsRef.current = sections;
	const serviceRef = useRef(service);
	serviceRef.current = service;

	useEffect(() => {
		activeRef.current = active;
	}, [active]);
	useEffect(() => {
		phaseRef.current = phase;
	}, [phase]);
	useEffect(() => {
		seenRef.current = seen;
	}, [seen]);

	useEffect(() => {
		const slugChanged = prevSlugRef.current !== slug;
		const navChanged = prevKeyRef.current !== location.key;
		prevSlugRef.current = slug;
		prevKeyRef.current = location.key;

		const hasJump = requestedIndex >= 0;
		if (requestedSection && !hasJump) {
			// Only reachable via a typo'd key in footer link data (or a key
			// that doesn't exist in this slug's section list).
			console.warn(`ServicePage: unknown section key "${requestedSection}" for slug "${slug}"`);
		}
		// A navigation that neither switches slug nor requests a section (e.g.
		// a placeholder '#' CTA pushing a hash entry) must not reset the page.
		// StrictMode effect re-runs (same location.key) fall through so the
		// lock timer cleared by the previous cleanup gets re-established.
		if (navChanged && !slugChanged && !hasJump) return;

		// Kill any in-flight goTo transition so its orphaned setPhase('idle')
		// can't unlock scrolling mid-entrance after this reset.
		transitionTimersRef.current.forEach((id) => clearTimeout(id));
		transitionTimersRef.current = [];

		window.scrollTo(0, 0);
		sectionElsRef.current.forEach((el) => {
			if (el) el.scrollTop = 0;
		});
		if (slugChanged) {
			// Different service = different section list and entrance cascade.
			setSeen(new Set());
		} else {
			// Same-slug jump: keep the seen-set so already-watched sections
			// don't replay their cascades, and mark the one we're leaving.
			const curr = activeRef.current;
			setSeen((s) => (s.has(curr) ? s : new Set(s).add(curr)));
		}
		setActive(startIndex);
		setPhase('in');
		accumulatorRef.current = 0;
		if (!service) return;
		// Hold the lock for the starting section's full entrance animation (or
		// the standard crossfade, whichever is longer). On a same-slug jump to
		// an already-seen section the cascade snaps, so only the fade matters.
		const startType = sections[startIndex] ?? 'hero';
		const entranceMs =
			!slugChanged && seenRef.current.has(startIndex) ? 0 : getEntranceMs(startType, service);
		const lockMs = Math.max(FADE_IN_MS, entranceMs);
		const t = window.setTimeout(() => setPhase('idle'), lockMs);
		return () => clearTimeout(t);
		// location.key re-runs this on every navigation, so a footer link
		// targeting a section of the slug already on screen still jumps.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [slug, service, location.key]);

	const goTo = useCallback((next: number) => {
		if (next < 0 || next >= sectionCountRef.current) return;
		if (next === activeRef.current) return;
		if (phaseRef.current !== 'idle') return;

		const curr = activeRef.current;
		accumulatorRef.current = 0;
		// Mark the section we're leaving as "seen" — entrance cascade
		// will be short-circuited on a future return.
		setSeen((s) => (s.has(curr) ? s : new Set(s).add(curr)));
		setPhase('out');

		// goTo only runs at idle, so no transition timers can be pending here.
		transitionTimersRef.current = [];
		transitionTimersRef.current.push(
			window.setTimeout(() => {
				// Arriving from below opens a tall section at its end, so
				// scrolling back up retraces its content in order.
				const el = sectionElsRef.current[next];
				if (el) el.scrollTop = next < curr ? el.scrollHeight : 0;
				setActive(next);
				setPhase('in');
			}, FADE_OUT_MS + BLACK_GAP_MS),
		);

		// Hold 'in' until the incoming section's entrance animation finishes.
		// Already-seen sections snap to their final state instantly, so we
		// only need to hold for the wrapper fade-in.
		const svc = serviceRef.current;
		const nextType = svc ? sectionsRef.current[next] : undefined;
		const sectionMs =
			seenRef.current.has(next) || !nextType || !svc
				? 0
				: getEntranceMs(nextType, svc);
		const lockMs = Math.max(FADE_IN_MS, sectionMs);
		transitionTimersRef.current.push(
			window.setTimeout(
				() => {
					setPhase('idle');
				},
				FADE_OUT_MS + BLACK_GAP_MS + lockMs,
			),
		);
	}, []);

	useEffect(() => {
		const handle = (e: WheelEvent) => {
			// Animation lock: block ALL wheel scroll while phase isn't idle,
			// even on the last section. Without this, scrolling on the last
			// section during its entrance animation lets the browser advance
			// the page natively into the footer.
			if (phaseRef.current !== 'idle') {
				e.preventDefault();
				return;
			}

			const curr = activeRef.current;
			if (window.scrollY === 0 && e.deltaY !== 0) {
				// Scroll the active section's own content first. Done by hand
				// (not by letting the event through) so a wheel over the fixed
				// navbar can't scroll the document down into the footer.
				const el = sectionElsRef.current[curr];
				if (sectionRoom(el, e.deltaY > 0 ? 1 : -1)) {
					e.preventDefault();
					el.scrollTop += wheelPx(e, el);
					accumulatorRef.current = 0;
					innerWheelAtRef.current = performance.now();
					return;
				}
				// Content just ran out under a continuous stream (trackpad
				// momentum): hold the deck until the stream pauses.
				if (performance.now() - innerWheelAtRef.current < INNER_SCROLL_SETTLE_MS) {
					e.preventDefault();
					accumulatorRef.current = 0;
					innerWheelAtRef.current = performance.now();
					return;
				}
			}

			const atLast = curr >= sectionCountRef.current - 1;
			if ((atLast && e.deltaY > 0) || window.scrollY > 0) return;

			e.preventDefault();

			accumulatorRef.current += e.deltaY;

			if (accumulatorRef.current < 0 && curr <= 0) {
				accumulatorRef.current = 0;
				return;
			}

			if (Math.abs(accumulatorRef.current) >= WHEEL_THRESHOLD) {
				const dir = accumulatorRef.current > 0 ? 1 : -1;
				goTo(curr + dir);
			} else {
				if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
				resetTimeoutRef.current = window.setTimeout(() => {
					accumulatorRef.current = 0;
				}, RESET_MS);
			}
		};
		window.addEventListener('wheel', handle, { passive: false });
		return () => window.removeEventListener('wheel', handle);
	}, [goTo]);

	useEffect(() => {
		const handle = (e: KeyboardEvent) => {
			const isDown = e.key === 'ArrowDown' || e.key === 'PageDown';
			const isUp = e.key === 'ArrowUp' || e.key === 'PageUp';
			if (!isDown && !isUp) return;

			// Animation lock: block native arrow-key scroll while phase isn't
			// idle. preventDefault must run before the early return — otherwise
			// the browser handles the keystroke and pages down to the footer.
			if (phaseRef.current !== 'idle') {
				e.preventDefault();
				return;
			}

			const curr = activeRef.current;
			const atLast = curr >= sectionCountRef.current - 1;

			// Scroll the active section's own content first.
			const el = sectionElsRef.current[curr];
			if (window.scrollY === 0 && sectionRoom(el, isDown ? 1 : -1)) {
				e.preventDefault();
				const isPage = e.key === 'PageDown' || e.key === 'PageUp';
				const step = isPage ? el.clientHeight * PAGE_SCROLL_RATIO : ARROW_SCROLL_PX;
				el.scrollBy({ top: isDown ? step : -step, behavior: 'smooth' });
				return;
			}

			if (isDown) {
				if (atLast || window.scrollY > 0) return;
				e.preventDefault();
				goTo(curr + 1);
			} else {
				if (window.scrollY > 0) return;
				e.preventDefault();
				goTo(curr - 1);
			}
		};
		window.addEventListener('keydown', handle);
		return () => window.removeEventListener('keydown', handle);
	}, [goTo]);

	useEffect(() => {
		const onStart = (e: TouchEvent) => {
			touchStartRef.current = e.touches[0].clientY;
			accumulatorRef.current = 0;
			touchGestureRef.current = null;
			touchManualRef.current = null;
		};
		const onMove = (e: TouchEvent) => {
			if (touchStartRef.current === null) return;

			// Animation lock: block touch scroll while phase isn't idle.
			if (phaseRef.current !== 'idle') {
				e.preventDefault();
				return;
			}

			const curr = activeRef.current;
			const atLast = curr >= sectionCountRef.current - 1;
			const delta = touchStartRef.current - e.touches[0].clientY;

			// Classify the gesture on its first movement — a preventDefault on
			// that first touchmove would cancel native scrolling for the rest
			// of the gesture. If the active section can scroll that way, the
			// whole gesture scrolls the section and never moves the deck.
			if (touchGestureRef.current === null) {
				if (delta === 0) return;
				const el = sectionElsRef.current[curr];
				if (window.scrollY === 0 && sectionRoom(el, delta > 0 ? 1 : -1)) {
					touchGestureRef.current = 'inner';
					const target = e.target instanceof Node ? e.target : null;
					if (!target || !el.contains(target)) {
						touchManualRef.current = { el, startTop: el.scrollTop };
					}
				} else {
					touchGestureRef.current = 'deck';
				}
			}
			if (touchGestureRef.current === 'inner') {
				accumulatorRef.current = 0;
				const manual = touchManualRef.current;
				if (manual) {
					e.preventDefault();
					manual.el.scrollTop = manual.startTop + delta;
				}
				// Otherwise the touch is on the section itself: let the browser
				// scroll it natively (momentum included).
				return;
			}

			if ((atLast && delta > 0) || window.scrollY > 0) {
				accumulatorRef.current = 0;
				return;
			}

			e.preventDefault();
			accumulatorRef.current = delta;
		};
		const onEnd = () => {
			const gesture = touchGestureRef.current;
			touchGestureRef.current = null;
			touchManualRef.current = null;
			if (phaseRef.current !== 'idle' || touchStartRef.current === null || gesture === 'inner') {
				touchStartRef.current = null;
				accumulatorRef.current = 0;
				return;
			}
			const curr = activeRef.current;
			const delta = accumulatorRef.current;
			if (Math.abs(delta) >= TOUCH_THRESHOLD) {
				const dir = delta > 0 ? 1 : -1;
				goTo(curr + dir);
			} else {
				accumulatorRef.current = 0;
			}
			touchStartRef.current = null;
		};
		window.addEventListener('touchstart', onStart);
		window.addEventListener('touchmove', onMove, { passive: false });
		window.addEventListener('touchend', onEnd);
		return () => {
			window.removeEventListener('touchstart', onStart);
			window.removeEventListener('touchmove', onMove);
			window.removeEventListener('touchend', onEnd);
		};
	}, [goTo]);

	if (!service) {
		return <Navigate to="/services" replace />;
	}

	const { feature, capabilities, metadata, feature2, capabilities2, metadata2 } = service;

	const getOpacity = (i: number): number => {
		if (i !== active) return 0;
		if (phase === 'out') return 0;
		return 1;
	};

	const getDuration = (): number => {
		if (phase === 'out') return FADE_OUT_MS / 1000;
		if (phase === 'in') return FADE_IN_MS / 1000;
		return 0.15;
	};

	// Feature-section indices are no longer fixed — with an optional second
	// feature block (e.g., Scale's Branding), the second pair's position depends
	// on whether metadata sits between them. Derive from the sections list.
	const featureTitleIdx = sections.indexOf('featureTitle');
	const featureDescIdx = sections.indexOf('featureDesc');
	const feature2TitleIdx = sections.indexOf('feature2Title');
	const feature2DescIdx = sections.indexOf('feature2Desc');

	const isFeatureActive = active === featureTitleIdx || active === featureDescIdx;
	const isFeature2Active = active === feature2TitleIdx || active === feature2DescIdx;

	// Track each underlay's y position only while we're inside its feature range.
	// When leaving (e.g., featureDesc → capabilities), we DON'T retarget y —
	// otherwise the gradient would visibly slide back to 0vh while opacity
	// fades. Keeping the last value means the gradient simply fades in place.
	const lastFeatureYRef = useRef('0vh');
	if (active === featureTitleIdx) lastFeatureYRef.current = '0vh';
	else if (active === featureDescIdx) lastFeatureYRef.current = '-100vh';

	const lastFeature2YRef = useRef('0vh');
	if (active === feature2TitleIdx) lastFeature2YRef.current = '0vh';
	else if (active === feature2DescIdx) lastFeature2YRef.current = '-100vh';

	const renderSection = (type: SectionType, isActive: boolean, hasBeenSeen: boolean): ReactNode => {
		const tx = (transition: object) => (hasBeenSeen ? { duration: 0 } : transition);
		switch (type) {
			case 'hero':
				return (
					<div className={classes.hero}>
						<div className={classes.heroInner}>
							<motion.span
								className={classes.eyebrow}
								initial={init}
								animate={isActive ? anim : init}
								transition={tx({
									delay: isActive ? EYEBROW_DELAY : 0,
									duration: isActive ? EYEBROW_DURATION : EXIT_DURATION,
									ease: EASE,
								})}
							>
								Services
							</motion.span>
							<motion.h1
								className={classes.title}
								initial={init}
								animate={isActive ? anim : init}
								transition={tx({
									delay: isActive ? TITLE_DELAY : 0,
									duration: isActive ? TITLE_DURATION : EXIT_DURATION,
									ease: EASE,
								})}
							>
								{service.title}
							</motion.h1>
						</div>
					</div>
				);
			case 'subHero': {
				// Per-slug class enables service-specific responsive width
				// rules (e.g. `.tagline_launch` overrides the inline width
				// with a viewport-driven ladder). Falls back to undefined →
				// no extra class when no slug-specific rule exists.
				const taglineSlugClass = slug ? classes[`tagline_${slug}`] : undefined;
				return (
					<div className={classes.subHero}>
						<motion.p
							className={`${classes.tagline} ${taglineSlugClass ?? ''} ${service.taglineItalic ? classes.italic : ''}`}
							style={{ width: service.taglineWidth, maxWidth: service.taglineWidth }}
							initial={init}
							animate={isActive ? anim : init}
							transition={tx({
								delay: isActive ? TAGLINE_DELAY : 0,
								duration: isActive ? TAGLINE_DURATION : EXIT_DURATION,
								ease: EASE,
							})}
						>
							{service.tagline}
						</motion.p>
					</div>
				);
			}
			case 'featureTitle':
			case 'feature2Title': {
				const f = type === 'featureTitle' ? feature : feature2;
				if (!f) return null;
				// Per-slug class enables service-specific responsive font-size
				// rules (e.g. `.featureTitle_evolve` adds a lg-breakpoint
				// reduction). Mirrors the `.tagline_<slug>` pattern on the
				// sub-hero. Falls back to undefined → no extra class when no
				// slug-specific rule exists for the active service.
				const titleSlugClass = slug ? classes[`featureTitle_${slug}`] : undefined;
				return (
					<div className={classes.featureHalf}>
						<div className={classes.featureHalfInner}>
							<motion.span
								className={classes.featureLabel}
								initial={init}
								animate={isActive ? anim : init}
								transition={tx({
									delay: isActive ? FEATURE_LABEL_DELAY : 0,
									duration: isActive ? FEATURE_LABEL_DURATION : EXIT_DURATION,
									ease: EASE,
								})}
							>
								{f.label}
							</motion.span>
							<motion.h2
								className={`${classes.featureTitle} ${titleSlugClass ?? ''}`}
								style={{
									fontSize: f.titleSize,
									lineHeight: f.titleLineHeight,
								}}
								initial={init}
								animate={isActive ? anim : init}
								transition={tx({
									delay: isActive ? FEATURE_TITLE_DELAY : 0,
									duration: isActive ? FEATURE_TITLE_DURATION : EXIT_DURATION,
									ease: EASE,
								})}
							>
								{f.title}
							</motion.h2>
						</div>
					</div>
				);
			}
			case 'featureDesc':
			case 'feature2Desc': {
				const f = type === 'featureDesc' ? feature : feature2;
				if (!f) return null;
				// Per-slug class enables service-specific responsive font-size
				// rules on the description (e.g. `.featureDescription_evolve`
				// has a full font-size ladder for the longest body copy).
				// Mirrors the slug-class pattern on the title / tagline.
				const descSlugClass = slug ? classes[`featureDescription_${slug}`] : undefined;
				return (
					<div className={classes.featureHalf}>
						<motion.p
							className={`${classes.featureDescription} ${descSlugClass ?? ''}`}
							style={{ width: f.descriptionWidth, maxWidth: f.descriptionWidth }}
							initial={init}
							animate={isActive ? anim : init}
							transition={tx({
								delay: isActive ? FEATURE_DESC_DELAY : 0,
								duration: isActive ? FEATURE_DESC_DURATION : EXIT_DURATION,
								ease: EASE,
							})}
						>
							{f.description}
						</motion.p>
					</div>
				);
			}
			case 'capabilities':
			case 'capabilities2': {
				const c = type === 'capabilities' ? capabilities : capabilities2;
				if (!c) return null;
				return (
					<div className={classes.capabilities}>
						<div className={classes.capabilitiesInner}>
							<motion.div
								className={classes.capabilitiesHeader}
								initial={init}
								animate={isActive ? anim : init}
								transition={tx({
									delay: isActive ? CAPABILITIES_LABEL_DELAY : 0,
									duration: isActive ? CAPABILITIES_DURATION : EXIT_DURATION,
									ease: EASE,
								})}
							>
								<span className={classes.capabilitiesLabel}>Capabilities</span>
								{c.comingSoon && (
									<span className={classes.comingSoonBadge}>Coming Soon</span>
								)}
							</motion.div>
							<div className={classes.capabilitiesList}>
								{c.items.map((item, idx) => (
									<motion.div
										key={item.title}
										className={classes.capabilityItem}
										initial={init}
										animate={isActive ? anim : init}
										transition={tx({
											delay: isActive
												? CAPABILITIES_ITEM_BASE_DELAY + idx * CAPABILITIES_ITEM_STAGGER
												: 0,
											duration: isActive ? CAPABILITIES_DURATION : EXIT_DURATION,
											ease: EASE,
										})}
									>
										<span className={classes.capabilityNumber}>{formatCapabilityIndex(idx)}</span>
										<div className={classes.capabilityRow}>
											<h3 className={classes.capabilityTitle}>{item.title}</h3>
											<p className={classes.capabilityDesc}>{item.description}</p>
										</div>
									</motion.div>
								))}
							</div>
						</div>
					</div>
				);
			}
			case 'metadata':
			case 'metadata2': {
				const m = type === 'metadata' ? metadata : metadata2;
				if (!m) return null;

				// Build a sequential narration:
				//   label word-stagger → postLabelGap → phrase1 word-stagger → (phrase2 gapBefore) → phrase2 … → blockGap → next block
				type WordInfo = { word: string; delay: number };
				type BlockTiming = { labelWords: WordInfo[]; bodyWords: WordInfo[] };

				const buildBlockTiming = (block: MetadataBlock, startT: number): [BlockTiming, number] => {
					// Label: animate word-by-word.
					const labelWords = block.label.split(' ');
					const labelInfos = labelWords.map((word, idx) => ({
						word,
						delay: startT + idx * METADATA_WORD_STAGGER,
					}));
					// Cursor advances past the label words + post-label gap.
					let t = startT + labelWords.length * METADATA_WORD_STAGGER + METADATA_POST_LABEL_GAP;

					// Phrases flatten into one continuous stream of words; gapBefore adds a
					// timing pause between phrases without forcing a visible line break.
					const bodyInfos: WordInfo[] = [];
					block.phrases.forEach((phrase) => {
						t += phrase.gapBefore ?? 0;
						const words = phrase.text.split(' ');
						words.forEach((word, wIdx) => {
							bodyInfos.push({ word, delay: t + wIdx * METADATA_WORD_STAGGER });
						});
						t += words.length * METADATA_WORD_STAGGER;
					});
					return [{ labelWords: labelInfos, bodyWords: bodyInfos }, t];
				};

				const [builtForTiming, afterBuiltForT] = buildBlockTiming(
					m.builtFor,
					METADATA_LABEL_DELAY,
				);
				const [timelineTiming] = buildBlockTiming(
					m.timeline,
					afterBuiltForT + METADATA_BLOCK_GAP,
				);

				const renderWords = (words: WordInfo[], className: string) =>
					words.map((info, idx) => (
						// Space lives OUTSIDE the span so the browser can break between inline-block
						// words at each space (enables natural text wrapping at the container's max-width).
						<Fragment key={idx}>
							<motion.span
								className={className}
								initial={init}
								animate={isActive ? anim : init}
								transition={tx({
									delay: isActive ? info.delay : 0,
									duration: isActive ? METADATA_WORD_DURATION : EXIT_DURATION,
									ease: EASE,
								})}
							>
								{info.word}
							</motion.span>
							{idx < words.length - 1 ? ' ' : ''}
						</Fragment>
					));

				const renderBlock = (timing: BlockTiming) => (
					<div className={classes.metadataBlock}>
						<span className={classes.metadataLabel}>
							{renderWords(timing.labelWords, classes.metadataWord)}
						</span>
						<div className={classes.metadataText}>
							{renderWords(timing.bodyWords, classes.metadataWord)}
						</div>
					</div>
				);

				return (
					<div className={classes.metadata}>
						<div className={classes.metadataInner}>
							{renderBlock(builtForTiming)}
							{renderBlock(timelineTiming)}
						</div>
					</div>
				);
			}
			case 'engagementModels': {
				const em = service.engagementModels;
				if (!em) return null;
				return (
					<div className={classes.engagement}>
						<div className={classes.engagementInner}>
							<div className={classes.engagementHeader}>
								<motion.span
									className={classes.engagementEyebrow}
									initial={init}
									animate={isActive ? anim : init}
									transition={tx({
										delay: isActive ? ENGAGEMENT_EYEBROW_DELAY : 0,
										duration: isActive ? ENGAGEMENT_DURATION : EXIT_DURATION,
										ease: EASE,
									})}
								>
									{em.eyebrow}
								</motion.span>
								<motion.h2
									className={classes.engagementHeading}
									initial={init}
									animate={isActive ? anim : init}
									transition={tx({
										delay: isActive ? ENGAGEMENT_HEADING_DELAY : 0,
										duration: isActive ? ENGAGEMENT_DURATION : EXIT_DURATION,
										ease: EASE,
									})}
								>
									{em.heading}
								</motion.h2>
							</div>
							<div className={classes.engagementCards}>
								{em.cards.map((card, idx) => (
									<motion.div
										key={card.title}
										className={`${classes.engagementCard} ${card.highlighted ? classes.engagementCardHighlighted : ''}`}
										initial={init}
										animate={isActive ? anim : init}
										transition={tx({
											delay: isActive
												? ENGAGEMENT_CARD_BASE_DELAY + idx * ENGAGEMENT_CARD_STAGGER
												: 0,
											duration: isActive ? ENGAGEMENT_DURATION : EXIT_DURATION,
											ease: EASE,
										})}
									>
										<span className={classes.engagementCardEyebrow}>{card.eyebrow}</span>
										<div className={classes.engagementCardBody}>
											<h3
												className={`${classes.engagementCardTitle} ${card.titleItalic ? classes.italic : ''}`}
											>
												{card.title}
											</h3>
											<p className={classes.engagementCardDescription}>{card.description}</p>
											<div className={classes.engagementCardCtas}>
												<Button
													as="link"
													size="md"
													variant="pop-up"
													href={card.primaryCta.href}
													onClick={handleCtaClick(card.primaryCta.href)}
													className={
														card.highlighted
															? classes.engagementCardPrimaryLight
															: classes.engagementCardPrimary
													}
												>
													{card.primaryCta.label}
												</Button>
												{card.secondaryCta && (
													<Button
														as="link"
														size="md"
														variant="ghost"
														href={card.secondaryCta.href}
														onClick={handleCtaClick(card.secondaryCta.href)}
														className={classes.engagementCardSecondary}
													>
														{card.secondaryCta.label}
													</Button>
												)}
											</div>
										</div>
									</motion.div>
								))}
							</div>
						</div>
					</div>
				);
			}
			case 'whyHumo': {
				const why = service.whyHumo;
				if (!why) return null;
				return (
					<div className={classes.why}>
						<div className={classes.whyInner}>
							<motion.span
								className={classes.whyEyebrow}
								initial={init}
								animate={isActive ? anim : init}
								transition={tx({
									delay: isActive ? WHY_EYEBROW_DELAY : 0,
									duration: isActive ? WHY_DURATION : EXIT_DURATION,
									ease: EASE,
								})}
							>
								{why.eyebrow}
							</motion.span>
							<div className={classes.whyContent}>
								<motion.h2
									className={classes.whyHeading}
									initial={init}
									animate={isActive ? anim : init}
									transition={tx({
										delay: isActive ? WHY_HEADING_DELAY : 0,
										duration: isActive ? WHY_DURATION : EXIT_DURATION,
										ease: EASE,
									})}
								>
									{why.heading}
								</motion.h2>
								<div className={classes.whyCards}>
									{why.items.map((item, idx) => (
										<motion.div
											key={item.title}
											className={classes.whyCard}
											initial={init}
											animate={isActive ? anim : init}
											transition={tx({
												delay: isActive ? WHY_CARD_BASE_DELAY + idx * WHY_CARD_STAGGER : 0,
												duration: isActive ? WHY_DURATION : EXIT_DURATION,
												ease: EASE,
											})}
										>
											<div className={classes.whyCardHeader}>
												<span className={classes.whyCardNumber}>{formatCapabilityIndex(idx)}</span>
												<h3 className={classes.whyCardTitle}>{item.title}</h3>
											</div>
											<p className={classes.whyCardDesc}>{item.description}</p>
										</motion.div>
									))}
								</div>
							</div>
						</div>
					</div>
				);
			}
			case 'fitCheck': {
				const fit = service.fitCheck;
				if (!fit) return null;

				const renderColumn = (col: FitColumnData, idx: number) => (
					<motion.div
						className={classes.fitColumn}
						initial={init}
						animate={isActive ? anim : init}
						transition={tx({
							delay: isActive ? FIT_COLUMN_BASE_DELAY + idx * FIT_COLUMN_STAGGER : 0,
							duration: isActive ? FIT_DURATION : EXIT_DURATION,
							ease: EASE,
						})}
					>
						<span className={classes.fitColumnLabel}>{col.label}</span>
						{col.items.map((item, iIdx) => (
							<p key={iIdx} className={classes.fitColumnItem}>
								<span className={classes.fitColumnBullet}>—</span>
								{item}
							</p>
						))}
					</motion.div>
				);

				return (
					<div className={classes.fit}>
						<div className={classes.fitInner}>
							<motion.span
								className={classes.fitEyebrow}
								initial={init}
								animate={isActive ? anim : init}
								transition={tx({
									delay: isActive ? FIT_EYEBROW_DELAY : 0,
									duration: isActive ? FIT_DURATION : EXIT_DURATION,
									ease: EASE,
								})}
							>
								{fit.eyebrow}
							</motion.span>
							<div className={classes.fitContent}>
								<motion.h2
									className={classes.fitHeading}
									initial={init}
									animate={isActive ? anim : init}
									transition={tx({
										delay: isActive ? FIT_HEADING_DELAY : 0,
										duration: isActive ? FIT_DURATION : EXIT_DURATION,
										ease: EASE,
									})}
								>
									{fit.heading}
								</motion.h2>
								<div className={classes.fitColumns}>
									{renderColumn(fit.forYou, 0)}
									{renderColumn(fit.notForYou, 1)}
								</div>
							</div>
						</div>
					</div>
				);
			}
			case 'contact':
				return (
					<div className={classes.contactWrapper}>
						<ContactSection isActive={isActive} hasBeenSeen={hasBeenSeen} />
					</div>
				);
			default:
				return null;
		}
	};

	return (
		<div className={classes.pageContainer}>
			<div className={classes.viewport}>
				<motion.div
					className={classes.featureUnderlay}
					style={{ background: feature.gradient }}
					initial={{ opacity: 0, y: 0 }}
					animate={{
						opacity: isFeatureActive ? 1 : 0,
						y: lastFeatureYRef.current,
					}}
					transition={{
						opacity: { duration: 0.3, ease: 'easeOut' },
						y: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
					}}
				/>
				{service.feature2 && (
					<motion.div
						className={classes.featureUnderlay}
						style={{ background: service.feature2.gradient }}
						initial={{ opacity: 0, y: 0 }}
						animate={{
							opacity: isFeature2Active ? 1 : 0,
							y: lastFeature2YRef.current,
						}}
						transition={{
							opacity: { duration: 0.6, ease: 'easeOut' },
							y: { duration: 1.4, ease: [0.22, 1, 0.36, 1] },
						}}
					/>
				)}
				{sections.map((type, i) => {
					const isCurrentActive = i === active;
					const isFeatureSection =
						i === featureTitleIdx ||
						i === featureDescIdx ||
						i === feature2TitleIdx ||
						i === feature2DescIdx;
					const isActive = isFeatureSection
						? isCurrentActive && phase !== 'out'
						: isCurrentActive;
					const hasBeenSeen = seen.has(i);
					return (
						<motion.div
							key={`${slug}-${i}`}
							ref={(el: HTMLDivElement | null) => {
								sectionElsRef.current[i] = el;
							}}
							className={classes.section}
							style={{
								pointerEvents: isActive && phase === 'idle' ? 'auto' : 'none',
							}}
							initial={{ opacity: i === startIndex ? 1 : 0 }}
							animate={{ opacity: getOpacity(i) }}
							transition={{ duration: getDuration(), ease: 'linear' }}
						>
							<div className={classes.sectionInner}>{renderSection(type, isActive, hasBeenSeen)}</div>
						</motion.div>
					);
				})}
			</div>
			<div className={classes.footerWrapper}>
				<Footer />
			</div>
			<Navbar
				frosted
				instant
				onService={isFeatureActive || isFeature2Active}
				buttonTint={
					isFeatureActive
						? getNavbarTintFromGradient(feature.gradient)
						: isFeature2Active && feature2
							? getNavbarTintFromGradient(feature2.gradient)
							: undefined
				}
			/>
		</div>
	);
}
