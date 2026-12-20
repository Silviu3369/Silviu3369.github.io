import type { StudyLink } from './studyTypes';

export const studySources = {
	"delego": {
		"repository": "https://github.com/Silviu3369/delego",
		"revision": "3af5714206861a43e5a608bd6f7dd95c17b46506",
		"reviewed": "2026-12-20"
	},
	"hq-branch-secure-network": {
		"repository": "https://github.com/Silviu3369/HQ-Branch-Secure-Network",
		"revision": "005125962c5bf2247a8eecc1f2a4cc97ffcff42d",
		"reviewed": "2026-09-07"
	},
	"cisco-blaze": {
		"repository": "https://github.com/Silviu3369/Cisco-Blaze-project",
		"revision": "9c1b2bbf3e98b8700e101649d5e4287f048143b9",
		"reviewed": "2026-09-07"
	},
	"blaze-ad-automation": {
		"repository": "https://github.com/Silviu3369/Blaze-AD-Automation",
		"revision": "dcd1eaef16ad45913a4b030077b5ca05d02f8c8e",
		"reviewed": "2026-09-07"
	},
	"isg-doctor": {
		"repository": "https://github.com/Silviu3369/ISG-Doctor",
		"revision": "b8f0e9b0e1b93af345a2833286383e1d6f897478",
		"reviewed": "2026-09-07"
	},
	"isg-desk": {
		"repository": "https://github.com/Silviu3369/ISG-Desk",
		"revision": "248c772db7f0facd3155129393ac2260aa5b4126",
		"reviewed": "2026-09-07"
	},
	"isg-printer": {
		"repository": "https://github.com/Silviu3369/ISG-Printer",
		"revision": "c865abe8d96ba0bc6ad249293b6a79bfa10ef553",
		"reviewed": "2026-09-07"
	},
	"aion": {
		"repository": "https://github.com/Silviu3369/AION",
		"revision": "041ca4bf2071f303d81b179ba922d36f7d86b280",
		"reviewed": "2026-09-07"
	},
	"nexus": {
		"repository": "https://github.com/Silviu3369/Nexus",
		"revision": "79677b6a8886966c8dcf20619b95eca53628d420",
		"reviewed": "2026-09-07"
	}
} as const;

export type StudySlug = keyof typeof studySources;

export function sourceLink(slug: StudySlug, path: string, label: string): StudyLink {
	const source = studySources[slug];
	return { label, href: source.repository + '/blob/' + source.revision + '/' + path.split('/').map(encodeURIComponent).join('/') };
}
