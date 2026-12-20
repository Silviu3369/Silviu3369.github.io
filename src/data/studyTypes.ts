import type { StudySlug } from './studySources';

export interface StudyLink { label: string; href: string }
export interface StudyFact { label: string; value: string }
export interface StudyModule {
	id: string;
	label: string;
	title: string;
	summary: string;
	facts: readonly StudyFact[];
	decision: { title: string; text: string };
	sources: readonly StudyLink[];
}
export interface StudyScenario {
	id: string;
	label: string;
	title: string;
	question: string;
	steps: readonly { title: string; text: string }[];
	outcome: string;
	verify: readonly string[];
	sources: readonly StudyLink[];
}
export interface ProjectStudy {
	slug: StudySlug;
	section: 'engineering' | 'products' | 'labs';
	title: string;
	kicker: string;
	summary: string;
	kind: 'network' | 'pipeline' | 'layers';
	facts: readonly StudyFact[];
	exploreTitle: string;
	exploreIntro: string;
	modules: readonly StudyModule[];
	scenarios: readonly StudyScenario[];
	evidence: string;
	notes: readonly { title: string; text: string }[];
	resources: readonly StudyLink[];
	image?: { src: string; alt: string; width: number; height: number };
	related?: StudyLink;
}

export const fact = (label: string, value: string): StudyFact => ({ label, value });
export const step = (title: string, text: string) => ({ title, text });
