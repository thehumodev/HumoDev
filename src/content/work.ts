import data from './work.json';

// Case study copy lives in work.json so the SEO build script
// (scripts/build-seo-pages.mjs) can read the same source as the pages.

export type CaseStudyFact = { label: 'Client' | 'Services' | 'Status' | 'Result'; value: string };
export type CaseStudyImage = { src: string; alt: string; width: number; height: number };
export type CaseStudy = {
	slug: 'ayaans-motion-academy' | 'resense' | 'nook';
	name: string;
	sector: string;
	status: 'Completed' | 'In development';
	summary: string;
	tagline?: string;
	facts: CaseStudyFact[];
	gradient: string;
	hero: { kind: 'device' | 'strip' | 'type'; image?: CaseStudyImage };
	challenge: string[];
	whatWeDid: { intro: string; items: string[] };
	gallery: (CaseStudyImage & { caption?: string })[];
	result: { figure?: string; figureLabel?: string; text: string[] };
};

export const caseStudies = data.caseStudies as CaseStudy[];

export function getCaseStudy(slug: string): CaseStudy | undefined {
	return caseStudies.find((c) => c.slug === slug);
}

export function nextCaseStudy(slug: string): CaseStudy {
	const i = caseStudies.findIndex((c) => c.slug === slug);
	return caseStudies[(i + 1) % caseStudies.length];
}
