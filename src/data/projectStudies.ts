import { engineeringStudies } from './engineeringStudies';
import { productStudies } from './productStudies';
import { labStudies } from './labStudies';
export { studySources } from './studySources';
export type { ProjectStudy } from './studyTypes';

export const projectStudies = [...engineeringStudies, ...productStudies, ...labStudies];

export function getProjectStudy(slug: string) {
	const study = projectStudies.find((item) => item.slug === slug);
	if (!study) throw new Error(`Missing project study: ${slug}`);
	return study;
}
