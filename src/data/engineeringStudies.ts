import { fact, step, type ProjectStudy } from './studyTypes';
import { sourceLink } from './studySources';

const hq = (path: string, label: string) => sourceLink('hq-branch-secure-network', path, label);
const hqPlan = hq('IP-Plan', 'IP and VLAN plan');
const hqDesign = hq('Project Overview – HQ & Branch Secure Network', 'Network design');
const hqChecks = hq('README.md', 'Documented validation checks');
const blaze = (path: string, label: string) => sourceLink('cisco-blaze', path, label);
const blazeDoc = blaze('BlazeDocumenatie.docx', 'Technical documentation (.docx)');
const ad = (path: string, label: string) => sourceLink('blaze-ad-automation', path, label);
const adCode = ad('Blaze.ps1', 'Provisioning script');
const adGuide = ad('Usage.md', 'Usage and verification guide');

export const engineeringStudies: readonly ProjectStudy[] = [
	{
		slug: 'hq-branch-secure-network', section: 'engineering', title: 'HQ–Branch Secure Network', kicker: 'Site-to-site VPN and DMZ', kind: 'network',
		summary: 'Two campuses, one shared service boundary. Explore the client networks, the central DMZ, and the VPN that connects them; then follow the checks behind a working branch.',
		facts: [fact('campuses', '2'), fact('client & management VLANs', '9'), fact('DMZ subnet', '1')],
		exploreTitle: 'Choose a part of the network.', exploreIntro: 'The two sites reuse VLAN 60 for management, with a different subnet at each location.',
		modules: [
			{ id: 'hq-campus', label: 'HQ campus', title: 'Department networks behind a core pair', summary: 'MS1-HQ and MS2-HQ provide HSRP gateways. ASA-HQ separates the internal networks, the DMZ, and the ISP uplink.',
				facts: [fact('VLAN 20 · Engineers', '192.168.20.0/24 · VIP 192.168.20.1'), fact('VLAN 30 · Office', '192.168.30.0/24 · VIP 192.168.30.1'), fact('VLAN 40 · Sales', '192.168.40.0/24 · VIP 192.168.40.1'), fact('VLAN 50 · IT', '192.168.50.0/24 · VIP 192.168.50.1'), fact('VLAN 60 · Management', '192.168.60.0/24 · VIP 192.168.60.1')],
				decision: { title: 'A stable client gateway', text: 'The address plan assigns .1 to HSRP, with .2 and .3 on the cores. A core-role transition should leave the client gateway unchanged.' }, sources: [hqPlan, hqDesign] },
			{ id: 'central-dmz', label: 'Shared DMZ', title: 'Services have their own firewall boundary', summary: 'The addressing plan places both DHCP scope servers in the HQ DMZ. Public services and internal dependencies therefore need different access policies.',
				facts: [fact('Subnet / ASA gateway', '192.168.10.0/24 · 192.168.10.1'), fact('DNS', '192.168.10.3'), fact('HQ / Branch DHCP', '192.168.10.4 / 192.168.10.5'), fact('Web / Email', '192.168.10.6 / 192.168.10.7'), fact('FTP / NTP', '192.168.10.8')],
				decision: { title: 'An address translation is only one part', text: 'The design combines static NAT with inbound ACLs for public services. Internal DHCP relay is a separate path that must also be reachable and permitted.' }, sources: [hqPlan, hqDesign] },
			{ id: 'branch-campus', label: 'Branch campus', title: 'A second address space, connected by IPsec', summary: 'The branch uses 172.16.x.x networks behind its own core pair and ASA. Its edge address is 203.0.113.5/30 in this lab.',
				facts: [fact('VLAN 70 · Marketing', '172.16.70.0/24 · VIP 172.16.70.1'), fact('VLAN 80 · Office', '172.16.80.0/24 · VIP 172.16.80.1'), fact('VLAN 90 · Sales', '172.16.90.0/24 · VIP 172.16.90.1'), fact('VLAN 60 · Management', '172.16.60.0/24 · VIP 172.16.60.1')],
				decision: { title: 'Separate internet and inter-site paths', text: 'Internet PAT and site-to-site IPsec serve different traffic. Verify VPN policy and NAT handling together when a branch client cannot reach an HQ service.' }, sources: [hqPlan, hqDesign] },
		],
		scenarios: [
			{ id: 'branch-lease', label: 'A branch client needs DHCP', title: 'Trace a lease across the site boundary', question: 'Which server supplies a Marketing client in VLAN 70?',
				steps: [step('Client segment', 'Begin in 172.16.70.0/24 and confirm the access VLAN.'), step('Relay destination', 'The plan lists the Branch-scope DHCP server at 192.168.10.5 in the HQ DMZ.'), step('Site connectivity', 'Inspect routing, IPsec policy, and filtering between the relay and the server.'), step('Lease options', 'Compare the received address, mask, gateway, and DNS with the VLAN plan.')],
				outcome: 'The expected gateway is 172.16.70.1. The published overview and address plan describe the Branch DHCP placement differently; inspect the actual lab configuration before choosing the relay target.', verify: ['Locate the DHCP server in Packet Tracer.', 'Inspect the VLAN 70 relay and matching scope.', 'Renew a test lease and record its options.'], sources: [hqPlan, hqDesign] },
			{ id: 'public-service', label: 'A public service is unreachable', title: 'Follow the DMZ publication path', question: 'The web server has an internal address. How is the intended service exposed?',
				steps: [step('Start outside', 'Use the lab’s configured public destination, rather than the internal server IP.'), step('Translation', 'Review the static NAT mapping to web server 192.168.10.6.'), step('Permission', 'Check the outside ACL for the intended protocol and service.'), step('Return traffic', 'Confirm server addressing, gateway, and return-path behavior.')],
				outcome: 'Only the intended published service should be reachable. The walkthrough does not infer the public NAT address from the server’s private address.', verify: ['Inspect show xlate and show access-list.', 'Compare permitted and non-permitted service tests.', 'Confirm internal access separately from external access.'], sources: [hqDesign, hqChecks] },
			{ id: 'vpn-path', label: 'The branch cannot reach HQ', title: 'A VPN session is not an end-to-end test', question: 'What should be checked beyond an established IPsec session?',
				steps: [step('Local gateway', 'Establish that the client can reach its own gateway first.'), step('VPN state', 'Inspect the IKE and IPsec security associations at both ends.'), step('Forwarding policy', 'Check routes, selected traffic, NAT, and the relevant ACLs.'), step('Service response', 'Test a known HQ service and observe traffic in both directions.')],
				outcome: 'A successful application exchange is stronger evidence than a tunnel-state label. Recovery timing remains a lab measurement.', verify: ['Use show crypto isakmp sa and show crypto ipsec sa.', 'Compare traffic counters before and after a test.', 'Check OSPF and HSRP state without conflating them with IPsec.'], sources: [hqChecks, hqDesign] },
		],
		evidence: 'Based on the published address plan and design documents. These are guided lab checks; the Packet Tracer file has not been executed here.',
		notes: [{ title: 'Branch DHCP placement', text: 'The IP plan locates 192.168.10.5 in the HQ DMZ, while the overview lists a Branch DHCP server under Branch Servers. The study follows the explicit addressing table and flags the placement for inspection.' }],
		resources: [hq('HQ BRANCH NETWORK.pkt', 'Packet Tracer project'), hqPlan, hqDesign, hqChecks], image: { src: '/assets/hq-branch-topology.webp', alt: 'Original HQ and Branch lab topology with both campuses and the central DMZ.', width: 1800, height: 696 },
	},
	{
		slug: 'cisco-blaze', section: 'engineering', title: 'Cisco Blaze', kicker: 'Subnet design and failover', kind: 'network',
		summary: 'A two-office network built from smaller /27 department networks. Explore its address plan and the different jobs of gateway redundancy, aggregated links, and inter-site encryption.',
		facts: [fact('offices', '2'), fact('routed department VLANs', '8'), fact('department subnet size', '/27')],
		exploreTitle: 'Explore the office model.', exploreIntro: 'The same locations and departments later become inputs to the companion Active Directory project.',
		modules: [
			{ id: 'city-one', label: 'Central office', title: 'Six departments in 192.168.1.x', summary: 'The central office uses adjacent /27 networks, each with its own documented HSRP virtual gateway.',
				facts: [fact('VLAN 10 · Guest', '192.168.1.0/27 · VIP 192.168.1.1'), fact('VLAN 20 · Office', '192.168.1.32/27 · VIP 192.168.1.33'), fact('VLAN 30 · IT', '192.168.1.64/27 · VIP 192.168.1.65'), fact('VLAN 40 · HR', '192.168.1.96/27 · VIP 192.168.1.97'), fact('VLAN 50 · Servers', '192.168.1.128/27 · VIP 192.168.1.129'), fact('VLAN 60 · Managers', '192.168.1.160/27 · VIP 192.168.1.161')],
				decision: { title: 'Subnet boundaries matter', text: 'Gateway addresses follow each /27 boundary. The .1 convention applies to the first subnet only; for VLAN 20 the gateway is .33.' }, sources: [blazeDoc] },
			{ id: 'city-two', label: 'Second office', title: 'Sales and Marketing in 172.16.1.x', summary: 'The second office contains two routed department networks. The document lists MS3 and R2-EDGE on its internal routed link.',
				facts: [fact('VLAN 70 · Sales', '172.16.1.0/27 · gateway 172.16.1.1'), fact('VLAN 80 · Marketing', '172.16.1.32/27 · gateway 172.16.1.33'), fact('Internal link', 'MS3 10.0.2.1 ↔ R2-EDGE 10.0.2.2 · /30'), fact('Supporting VLANs', '99 Native · 999 Blackhole; no routed subnet listed')],
				decision: { title: 'Do not assume identical redundancy', text: 'The central office explicitly documents a core pair and HSRP. The second-office table labels gateway addresses without identifying an equivalent core pair.' }, sources: [blazeDoc] },
			{ id: 'blaze-backbone', label: 'Backbone & boundary', title: 'Different mechanisms protect different layers', summary: 'The design combines a central ASA, edge routers, IPsec connectivity, OSPF, and LACP between the central cores.',
				facts: [fact('Central WAN', 'R1-EDGE 203.0.113.1 ↔ ISP 203.0.113.2 · /30'), fact('Second-office WAN', 'R2-EDGE 203.0.113.5 ↔ ISP 203.0.113.6 · /30'), fact('Central core interconnect', 'MS1 ↔ MS2 · LACP Port-Channel 1'), fact('Operational services', 'SYSLOG and NTP described in the design')],
				decision: { title: 'Name the failure you are testing', text: 'HSRP changes gateway roles, LACP groups physical links, and IPsec protects inter-site traffic. One mechanism’s healthy state does not establish the health of the others.' }, sources: [blazeDoc] },
		],
		scenarios: [
			{ id: 'subnet-choice', label: 'An Office client has no route', title: 'Check the /27 before changing routing', question: 'Why would 192.168.1.1 be the wrong gateway for the Office subnet?',
				steps: [step('Find the VLAN', 'Office clients belong to VLAN 20.'), step('Read the boundary', 'The subnet begins at 192.168.1.32 with mask 255.255.255.224.'), step('Match the gateway', 'The documented virtual gateway is 192.168.1.33.'), step('Then trace traffic', 'After local addressing is correct, inspect forwarding and policy.')],
				outcome: 'The client configuration should match the selected department subnet. Correct addressing is a prerequisite for interpreting a routing failure.', verify: ['Compare address, mask, and gateway on a lab client.', 'Check the switchport VLAN and SVI.', 'Retest local-gateway reachability before an inter-office test.'], sources: [blazeDoc] },
			{ id: 'redundancy-layers', label: 'A core link becomes unavailable', title: 'Separate link aggregation from gateway failover', question: 'Which state should change when a member link is removed from a port-channel?',
				steps: [step('Record both layers', 'Observe LACP members and the HSRP role before the change.'), step('Change one member', 'In the lab, make one central port-channel member unavailable.'), step('Inspect aggregation', 'Determine whether the remaining member can still carry traffic.'), step('Inspect the gateway', 'Check HSRP independently; a member-link failure does not itself describe a gateway-role transition.')],
				outcome: 'The design has multiple redundancy mechanisms. The actual result depends on link state, configuration, and the tested failure.', verify: ['Inspect EtherChannel membership and trunk state.', 'Record HSRP roles separately.', 'Measure traffic loss during the controlled lab test.'], sources: [blazeDoc] },
			{ id: 'network-to-identity', label: 'Continue into Active Directory', title: 'Use one organizational model across two systems', question: 'What can the office and department model contribute to identity provisioning?',
				steps: [step('Locate the user', 'Identify the office and department in the network model.'), step('Represent the hierarchy', 'The companion project derives city and department OUs from its input data.'), step('Map the role', 'Global groups and domain-local groups model roles and resource permissions.'), step('Review both systems', 'A directory group does not configure a network ACL; each access boundary needs its own verification.')],
				outcome: 'Shared naming makes the two projects easier to understand together. It does not automatically synchronize switch configuration with Active Directory.', verify: ['Compare the two projects’ department names.', 'Inspect the automation input and GroupMap.', 'Verify network reachability and resource authorization separately.'], sources: [blazeDoc, adCode] },
		],
		evidence: 'The addressing and topology model comes from the original Word document. The lab file has not been executed as part of this study.',
		notes: [{ title: 'Use the Word document', text: 'The repository file named BlazeDocumenation.md contains an Office document rather than Markdown text. The source links here point to the explicitly named .docx document.' }],
		resources: [blaze('Blaze.pkt', 'Packet Tracer project'), blazeDoc, blaze('README.md', 'Project overview')], image: { src: '/assets/cisco-blaze-topology.webp', alt: 'Original Cisco Blaze topology connecting the central office and second office.', width: 1885, height: 737 }, related: { label: 'Explore Blaze AD Automation', href: '/engineering/blaze-ad-automation/' },
	},
	{
		slug: 'blaze-ad-automation', section: 'engineering', title: 'Blaze AD Automation', kicker: 'Active Directory with PowerShell', kind: 'pipeline',
		summary: 'Follow the path from a city and department model to directory objects, access groups, home folders, and an audit report. Each stage links directly to the PowerShell implementation.',
		facts: [fact('input format', 'JSON'), fact('group model', 'GG → DL'), fact('audit output', 'CSV')],
		exploreTitle: 'Follow the provisioning stages.', exploreIntro: 'Explore what each stage reads, creates, and leaves for an administrator to verify.',
		modules: [
			{ id: 'input-model', label: 'Input & hierarchy', title: 'Turn locations into directory structure', summary: 'Blaze.ps1 loads a JSON configuration, imports ActiveDirectory, and derives city and department OUs from UsersByLocation.',
				facts: [fact('Default configuration', 'blaze_config.local.json'), fact('OU model', 'Parent OU → City → Department'), fact('Group container', 'OU=Groupen'), fact('Folder roots', 'Folders.BasePath and HomeFoldersBasePath')], decision: { title: 'Review inputs before provisioning', text: 'The input names drive directory searches and filesystem paths. The walkthrough explains those relationships without executing the script or requesting domain credentials.' }, sources: [adCode] },
			{ id: 'role-mapping', label: 'Roles & groups', title: 'Separate role membership from resource access', summary: 'GlobalGroups and DomainLocalGroups create security groups. GroupMap nests global groups inside domain-local groups, while UserTitleMap maps titles to roles.',
				facts: [fact('Role membership', 'UserTitleMap: title → global group'), fact('Resource membership', 'GroupMap: global group → domain-local groups'), fact('Group scopes', 'Global and DomainLocal'), fact('Audit fields', 'GG and DLs')], decision: { title: 'Trace the whole chain', text: 'To explain access, follow the user’s role group, its resource-group memberships, and the ACL that references those groups.' }, sources: [adCode, adGuide] },
			{ id: 'folders-shares', label: 'Folders & access', title: 'SMB publication and NTFS permissions are distinct', summary: 'The script creates home folders and department folders. Shares use Everyone FullAccess at the share layer, leaving the NTFS rules central to the resulting access boundary.',
				facts: [fact('Home folder name', 'FirstName_LastName beneath USRS_<Department>'), fact('New home-folder ACL', 'User and Administrators: FullControl'), fact('Department ACL', 'Configured groups and rights plus Administrators'), fact('Department share switch', 'Shares = true')], decision: { title: 'A share name is not an access verdict', text: 'Review effective NTFS and share permissions together. In this script, per-user shares are created independently of the Shares switch that gates department shares.' }, sources: [adCode] },
			{ id: 'audit-output', label: 'Audit & reruns', title: 'Inspect what was processed and what was created', summary: 'The CSV records the user, OU, home paths, groups, and CreatedNow. Existing objects and new objects follow different branches in the script.',
				facts: [fact('Report location', 'exports beside Blaze.ps1'), fact('Filename pattern', 'Blaze-Users-<timestamp>.csv'), fact('Creation marker', 'CreatedNow'), fact('Identity model', 'First initial + surname, lowercase, capped at 20 characters')], decision: { title: 'A rerun is not a dry run', text: 'The script skips creating some existing objects but still performs other work, including department ACL updates. Review existing state rather than treating a repeat run as a no-op.' }, sources: [adCode] },
		],
		scenarios: [
			{ id: 'new-user', label: 'Add someone to a department', title: 'Trace a user through the input model', question: 'Which inputs determine the OU, role, and home folder?',
				steps: [step('City and department', 'UsersByLocation identifies the OU path.'), step('Identity', 'FirstName and LastName generate the account identifier and folder name.'), step('Role', 'UserTitleMap selects a global group; GroupMap supplies resource-group membership.'), step('Audit', 'The report records the chosen paths, groups, and whether the user was newly created.')],
				outcome: 'One input record drives several objects. Review identifier collisions and the intended mapping before provisioning in an isolated domain.', verify: ['Check that the generated account name is unique.', 'Inspect OU and role mappings.', 'Compare the resulting user, folder ACL, and CSV row.'], sources: [adCode] },
			{ id: 'access-question', label: 'Explain access to a share', title: 'Follow user → role → resource → permission', question: 'Which object actually grants access to the department folder?',
				steps: [step('User role', 'Find the user’s global group.'), step('Resource group', 'Resolve GroupMap membership into the relevant domain-local group.'), step('Folder ACL', 'Read the configured NTFS right for that group.'), step('Effective access', 'Inspect the share and filesystem permissions and test with the intended account.')],
				outcome: 'The group chain explains the intended permission. Effective access must still be inspected on the actual share and folder.', verify: ['Check nested membership in AD.', 'Review inheritance and explicit NTFS entries.', 'Compare an intended member and a non-member in the lab.'], sources: [adCode, adGuide] },
			{ id: 'repeat-run', label: 'Review a second run', title: 'Existing state changes the execution path', question: 'Does a second run repair every existing object?',
				steps: [step('Existing objects', 'OU, group, user, and share creation is conditional.'), step('Home folders', 'Home-folder ACL initialization is inside the new-folder branch.'), step('Department folders', 'Department ACLs are reset and applied on the provisioning path.'), step('Report', 'Use CreatedNow alongside directory and filesystem inspection.')],
				outcome: 'The implementation does not perform complete desired-state reconciliation. The broad idempotency claim in Usage.md needs this qualification.', verify: ['Compare existing and newly created home folders.', 'Review department ACL changes before rerunning.', 'Do not use the CSV alone as proof of correct permissions.'], sources: [adCode, adGuide] },
		],
		evidence: 'Based on a read-only review of Blaze.ps1 and Usage.md. No Active Directory objects, shares, users, or permissions were changed.',
		notes: [{ title: 'Guide and repository paths', text: 'Usage.md shows scripts and config subdirectories; the inspected repository stores Blaze.ps1 and blaze_config.local.json at its root. The script’s own default path is used here.' }, { title: 'Rerun behavior', text: 'Usage.md describes ACLs as re-applied. The script re-applies department ACLs, but initializes a home-folder ACL only when that folder is newly created.' }],
		resources: [adCode, adGuide, ad('README.md', 'Project overview')], related: { label: 'Explore the Cisco Blaze network', href: '/engineering/cisco-blaze/' },
	},
];
