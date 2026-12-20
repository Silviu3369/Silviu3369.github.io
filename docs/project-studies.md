# Interactive project studies

The site has ten studies covering four engineering projects, three ISG products and
three AI projects (Delego, AION and Nexus). GalileoEngine retains its original presentation
and links directly to the official project website.

## Content and rendering

- `src/data/studySources.ts` pins the nine additional studies to reviewed GitHub
  revisions. Source links use exact repository filenames.
- `engineeringStudies.ts`, `productStudies.ts`, and `labStudies.ts` contain typed
  responsibilities, facts, scenarios, source notes, and resource links.
- `ProjectCaseStudy.astro` renders these studies with the site's existing theme
  tokens. Product pages retain their latest-release links.
- Corporate Multi-Zone Network retains its dedicated topology component and
  source model in `CorporateNetworkCaseStudy.astro` and `corporateNetwork.ts`.
- `studyExplorer.ts` progressively enhances both components. All panels are
  present in the static HTML. Native links work without JavaScript; enhanced
  selection supports keyboard activation, focus on small screens, direct
  fragments, and independent group selections in browser history.
- Each study has a compact section navigation below the main site header.
  Section links retain the selected panels. On small screens, scenario return
  links scroll to the choices and focus the selected choice.
- Labs use `/labs/[slug]/`, appear in Engineering and Open Source, and are
  included in the sitemap. The header associates them with Engineering.

## Updating a study

Review the repository at the new revision before changing its source pin.
Update the facts, scenarios, review date, and known discrepancies together.
Preserve the distinction between documented intent, inspected source behavior,
and measured runtime results. Download links can follow the latest release;
implementation citations should remain pinned.

The Cisco Blaze `.md` file contains an Office archive. Its study instead cites
the explicitly named `BlazeDocumenatie.docx`, read as a Word document.
AION's simulated device state and Nexus's configured
Home Assistant HTTP calls are described as distinct integration models.

## Verification

```text
pnpm build
python scripts/check-study-pages.py
```

The Python check uses only the standard library. It validates all built study
pages for unique IDs, matching controls and panels, unhidden static content,
accessible panel headings, fragment targets, local links, image assets, pinned
GitHub source links, and sitemap inclusion.

Browser QA also covers desktop and mobile layouts, keyboard selection,
Back/Forward state, direct links, source disclosures, and theme compatibility.
The website does not run the desktop applications, network labs, directory
provisioning scripts, microphones, AI services, or device integrations.

This work is local. Build success does not establish deployment to ghimpau.eu.
