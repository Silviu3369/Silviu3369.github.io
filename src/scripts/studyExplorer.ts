/** Enhance the server-rendered case study; every panel remains readable without JavaScript. */
class StudyExplorer extends HTMLElement {
	private controller?: AbortController;

	connectedCallback() {
		this.controller?.abort();
		this.controller = new AbortController();
		const { signal } = this.controller;
		const groups = Array.from(this.querySelectorAll<HTMLElement>('[data-explorer-group]'));
		const study = this.closest<HTMLElement>('[data-study]');

		const saveSelections = (id: string) => {
			const selections = Object.fromEntries(groups.map((group) => [group.id, group.dataset.selectedPanel]));
			const state = { ...window.history.state, networkExplorerSelections: selections };
			if (window.location.hash !== `#${id}`) window.history.pushState(state, '', `#${id}`);
			else window.history.replaceState(state, '', `#${id}`);
		};

		const select = (group: HTMLElement, id: string, announce = false) => {
			const panels = Array.from(group.querySelectorAll<HTMLElement>('[data-explorer-panel]'));
			const selected = panels.find((panel) => panel.id === id);
			if (!selected) return;
			group.dataset.selectedPanel = id;

			for (const panel of panels) panel.hidden = panel !== selected;
			for (const link of group.querySelectorAll<HTMLAnchorElement>('[data-panel-link]')) {
				if (link.dataset.panelLink === id) link.setAttribute('aria-current', 'true');
				else link.removeAttribute('aria-current');
				link.setAttribute('aria-controls', link.dataset.panelLink ?? '');
			}
			for (const route of group.querySelectorAll<SVGElement>('[data-route]')) {
				route.classList.toggle('is-active', id === group.dataset.allRoutesPanel || route.dataset.route === id);
			}
			if (announce) {
				const status = group.querySelector<HTMLElement>('[data-selection-status]');
				if (status) status.textContent = `${selected.dataset.panelName}. Details updated.`;
			}
		};

		const restoreFromUrl = () => {
			const hash = window.location.hash.slice(1);
			const saved: unknown = window.history.state?.networkExplorerSelections;
			for (const group of groups) {
				const panels = Array.from(group.querySelectorAll<HTMLElement>('[data-explorer-panel]'));
				const savedId = saved && typeof saved === 'object' && group.id in saved
					? (saved as Record<string, unknown>)[group.id] : undefined;
				const matched = panels.find((panel) => panel.id === hash)
					?? panels.find((panel) => panel.id === savedId);
				select(group, matched?.id ?? group.dataset.defaultPanel ?? '');
			}
		};

		for (const group of groups) {
			for (const link of group.querySelectorAll<HTMLAnchorElement>('[data-panel-link]')) {
				link.addEventListener('click', (event) => {
					if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
					const id = link.dataset.panelLink;
					if (!id) return;
					event.preventDefault();
					select(group, id, true);
					if (window.matchMedia('(max-width: 1000px)').matches) {
						const panel = Array.from(group.querySelectorAll<HTMLElement>('[data-explorer-panel]'))
							.find((candidate) => candidate.id === id);
						panel?.focus({ preventScroll: true });
						panel?.scrollIntoView({ block: 'start', behavior: 'instant' });
					}
					// Keep ordinary link behavior for modified clicks and preserve back/forward navigation.
					saveSelections(id);
				}, { signal });
			}
		}

		restoreFromUrl();
		for (const link of study?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]:not([data-panel-link])') ?? []) {
			link.addEventListener('click', (event) => {
				if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
				const target = document.getElementById(link.hash.slice(1));
				if (!target || !study?.contains(target)) return;
				event.preventDefault();
				saveSelections(target.id);
				const focusTarget = link.hasAttribute('data-study-return')
					? target.querySelector<HTMLElement>('[aria-current="true"]') ?? target : target;
				focusTarget.focus({ preventScroll: true });
				target.scrollIntoView({ block: 'start', behavior: 'auto' });
			}, { signal });
		}
		this.setAttribute('data-enhanced', '');
		window.addEventListener('hashchange', restoreFromUrl, { signal });
		window.addEventListener('popstate', restoreFromUrl, { signal });
	}

	disconnectedCallback() {
		this.controller?.abort();
	}
}

if (!customElements.get('study-explorer')) customElements.define('study-explorer', StudyExplorer);
