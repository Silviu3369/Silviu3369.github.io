/** Editorial model of the published lab. Source links are pinned so claims remain reviewable. */
export const networkSource = {
	repository: 'https://github.com/Silviu3369/Corporate-Multi-Zone-Network',
	revision: '9354d8cc1cd4d5eaec05f6534b4c73de3369bc38',
	reviewed: '2026-09-06',
} as const;

export function networkSourceUrl(file: string, lines?: readonly [number, number]): string {
	const anchor = lines ? `#L${lines[0]}-L${lines[1]}` : '';
	return `${networkSource.repository}/blob/${networkSource.revision}/${encodeURIComponent(file)}${anchor}`;
}

export const networkResources = {
	documentation: networkSourceUrl('Documentation'),
	addressing: networkSourceUrl('Corporate Multi-Zone Network – IP Addressing Table'),
	readme: networkSourceUrl('README.md'),
	topology: networkSourceUrl('Topology.PNG'),
	project: networkSourceUrl('Corporate-Multi-Zone-Network.pkt'),
};

export type NetworkZoneId = 'zone-hq' | 'zone-core' | 'zone-operations' | 'zone-finance';

export interface NetworkVlan {
	id: number;
	name: string;
	purpose: string;
	subnet: string;
	gateway: string;
}

export interface NetworkZone {
	id: NetworkZoneId;
	number: number;
	name: string;
	mapLabel: string;
	role: string;
	summary: string;
	vlans: readonly NetworkVlan[];
	devices: string;
	connectivity: string;
	dhcp: string;
	decision: { title: string; text: string };
	source: string;
	note?: { title: string; text: string };
}

export const networkZones: readonly NetworkZone[] = [
	{
		id: 'zone-hq', number: 1, name: 'Headquarters', mapLabel: 'Headquarters', role: 'Spoke 1',
		summary: 'HQ keeps IT, wireless clients, services, and device management in separate VLANs. Its edge router connects the site to the two central hubs.',
		vlans: [
			{ id: 5, name: 'SSH-MGMT', purpose: 'Device management', subnet: '192.168.5.0/24', gateway: '192.168.5.1' },
			{ id: 10, name: 'SERVICES', purpose: 'Internal services', subnet: '192.168.10.0/24', gateway: '192.168.10.1' },
			{ id: 15, name: 'WIFI', purpose: 'Wireless clients', subnet: '192.168.15.0/24', gateway: '192.168.15.1' },
			{ id: 20, name: 'IT', purpose: 'IT department', subnet: '192.168.20.0/24', gateway: '192.168.20.1' },
		],
		devices: 'MS1 / MS2 core pair · DS-ZONE1 · EDGE-ZONE1',
		connectivity: 'Two documented hub connections; the local edge also provides internet NAT.',
		dhcp: 'Relayed to 192.168.40.5 in Zone 2.',
		decision: { title: 'Keep the gateway stable', text: 'Clients use the .1 virtual gateway. The two core switches use .2 and .3, allowing the active gateway role to change without changing the client configuration.' },
		source: networkSourceUrl('Documentation', [26, 83]),
	},
	{
		id: 'zone-core', number: 2, name: 'Server farm & DMZ', mapLabel: 'Server farm & DMZ', role: 'Hub 1 + Hub 2',
		summary: 'The central site hosts both hub routers and the shared services. Separate segments distinguish the DMZ, identity and file servers, monitoring, and device management.',
		vlans: [
			{ id: 40, name: 'DMZ', purpose: 'DHCP, DNS and web', subnet: '192.168.40.0/24', gateway: '192.168.40.1' },
			{ id: 45, name: 'SERVERS', purpose: 'Identity and files', subnet: '192.168.45.0/24', gateway: '192.168.45.1' },
			{ id: 50, name: 'INFRA-MGMT', purpose: 'NTP and SYSLOG', subnet: '192.168.50.0/24', gateway: '192.168.50.1' },
			{ id: 55, name: 'SSH-MGMT', purpose: 'Device management', subnet: '192.168.55.0/24', gateway: '192.168.55.1' },
		],
		devices: 'EDGE1 / EDGE2 hubs · ASA1 / ASA2 · MS1 / MS2 · DS-ZONE2',
		connectivity: 'The two hubs provide the documented overlay connections for all three spokes.',
		dhcp: 'Central server 192.168.40.5; HQ and Operations use DHCP relay.',
		decision: { title: 'Separate services by responsibility', text: 'DNS is at 192.168.40.6, while the domain controllers use VLAN 45. NTP (192.168.50.6) and SYSLOG (192.168.50.7) share the infrastructure segment.' },
		source: networkSourceUrl('Documentation', [85, 138]),
	},
	{
		id: 'zone-operations', number: 3, name: 'Operations', mapLabel: 'Operations', role: 'Spoke 2',
		summary: 'The operations branch separates guests, employees, internal staff, and management. Shared services stay at the central site while internet NAT remains at the branch edge.',
		vlans: [
			{ id: 25, name: 'GUEST', purpose: 'Guest network', subnet: '192.168.25.0/24', gateway: '192.168.25.1' },
			{ id: 30, name: 'USERS', purpose: 'Employees', subnet: '192.168.30.0/24', gateway: '192.168.30.1' },
			{ id: 35, name: 'STAFF', purpose: 'Internal staff', subnet: '192.168.35.0/24', gateway: '192.168.35.1' },
			{ id: 60, name: 'SSH-MGMT', purpose: 'Device management', subnet: '192.168.60.0/24', gateway: '192.168.60.1' },
		],
		devices: 'MS1 / MS2 core pair · DS-ZONE3 · EDGE-ZONE3',
		connectivity: 'Spoke connections to both hubs; internet access through EDGE-ZONE3.',
		dhcp: 'Relayed to 192.168.40.5 in Zone 2.',
		decision: { title: 'Give management its own boundary', text: 'VLAN 60 is reserved for management. The documented SSH policy restricts administrative access to management networks; separate user VLANs alone do not establish which traffic is permitted.' },
		source: networkSourceUrl('Documentation', [140, 165]),
	},
	{
		id: 'zone-finance', number: 4, name: 'Finance & marketing', mapLabel: 'Finance & marketing', role: 'Spoke 3',
		summary: 'Marketing, finance, and sales have dedicated segments in the 172.16.x.x address space. This branch is documented as using a local DHCP service.',
		vlans: [
			{ id: 70, name: 'MARKETING', purpose: 'Marketing', subnet: '172.16.70.0/24', gateway: '172.16.70.1' },
			{ id: 80, name: 'FINANCE', purpose: 'Finance', subnet: '172.16.80.0/24', gateway: '172.16.80.1' },
			{ id: 90, name: 'SALES', purpose: 'Sales', subnet: '172.16.90.0/24', gateway: '172.16.90.1' },
			{ id: 95, name: 'SSH-MGMT', purpose: 'Device management', subnet: '172.16.95.0/24', gateway: '172.16.95.1' },
		],
		devices: 'MS1 / MS2 core pair · DS-ZONE4 · EDGE-ZONE4',
		connectivity: 'Two documented hub connections and a local internet uplink.',
		dhcp: 'Local DHCP; the published server address needs verification.',
		decision: { title: 'A different branch service model', text: 'HQ and Operations depend on central DHCP relay. This branch places DHCP locally, making it useful to compare how local services and WAN dependencies are designed.' },
		source: networkSourceUrl('Documentation', [167, 188]),
		note: { title: 'Address to verify in the lab', text: 'The source lists the local DHCP server as 192.168.95.7, but its VLAN 95 is 172.16.95.0/24. The explorer preserves this discrepancy instead of choosing a replacement address.' },
	},
];

export interface NetworkScenario {
	id: string;
	label: string;
	title: string;
	question: string;
	steps: readonly { title: string; text: string }[];
	expected: string;
	verify: readonly string[];
	source: string;
}

/** These walkthroughs explain the design and suggest checks; none are recorded test results. */
export const networkScenarios: readonly NetworkScenario[] = [
	{
		id: 'scenario-dhcp', label: 'A client needs an address', title: 'From an HQ client to central DHCP',
		question: 'Why does a client at headquarters depend on a server in another zone?',
		steps: [
			{ title: 'Client VLAN', text: 'Start with an IT client in HQ VLAN 20: the documented subnet is 192.168.20.0/24.' },
			{ title: 'DHCP relay', text: 'The HQ design names 192.168.40.5 as its relay destination, across the site boundary.' },
			{ title: 'Inter-site routing', text: 'The design uses the hub connections and OSPF to reach Zone 2. Relay reachability also depends on the relevant security rules.' },
			{ title: 'Central service', text: 'The DHCP server is listed in Zone 2 VLAN 40. Its scope must match the client network and the intended virtual gateway.' },
		],
		expected: 'The design intends central DHCP to serve HQ. A successful lease, its gateway, and the relay path must be checked in the lab.',
		verify: ['Inspect VLAN 20 membership and the relay configuration.', 'Check reachability and filtering between the relay and 192.168.40.5.', 'Renew a test client lease and record the address, mask, gateway, and DNS options.'],
		source: networkSourceUrl('Documentation', [26, 83]),
	},
	{
		id: 'scenario-gateway', label: 'The active gateway fails', title: 'One client gateway, two core switches',
		question: 'What should change when the active HQ core switch becomes unavailable?',
		steps: [
			{ title: 'Virtual gateway', text: 'An HQ VLAN 20 client uses 192.168.20.1. This is the HSRP virtual address.' },
			{ title: 'Core pair', text: 'The document assigns .2 to MS1 and .3 to MS2, with priorities 110 and 100 respectively.' },
			{ title: 'Role transition', text: 'In a controlled lab, losing the active gateway should cause the eligible standby to take the active role.' },
			{ title: 'Recovery', text: 'Check reachability during the transition and after recovery. Verify the documented preemption behavior against the actual configuration.' },
		],
		expected: 'The client keeps the same .1 gateway. The source describes active/standby roles but provides no captured failover timing.',
		verify: ['Record the initial HSRP roles, priorities, and virtual IP.', 'Monitor traffic while making the active gateway unavailable in the lab.', 'Record packet loss, recovery time, and the roles after restoration.'],
		source: networkSourceUrl('Documentation', [44, 70]),
	},
	{
		id: 'scenario-hub', label: 'One hub is unavailable', title: 'Follow the remaining hub connection',
		question: 'What does a second hub contribute to the architecture?',
		steps: [
			{ title: 'Two central routers', text: 'Zone 2 contains EDGE1-ZONE2 and EDGE2-ZONE2, documented as the two overlay hubs.' },
			{ title: 'Spoke connectivity', text: 'HQ, Operations, and Finance each have connections toward both hubs in the published design.' },
			{ title: 'A changed route', text: 'If one hub becomes unavailable, continued reachability depends on the remaining tunnel, routing adjacencies, and valid forwarding policy.' },
			{ title: 'End-to-end check', text: 'A tunnel state alone does not establish application recovery. Follow traffic from a spoke to a central service and back.' },
		],
		expected: 'The intended outcome is a usable alternate hub path. Actual support, forwarding behavior, and recovery time require verification in the chosen lab environment.',
		verify: ['Resolve the tunnel-address discrepancies in the source notes below.', 'Check the configured tunnels, routing neighbors, and routes before and after the failure.', 'Record end-to-end service reachability; no measured failover result is published with this walkthrough.'],
		source: networkSourceUrl('Documentation', [85, 138]),
	},
	{
		id: 'scenario-management', label: 'Someone connects over SSH', title: 'Trace the management boundary',
		question: 'How should the network distinguish a management client from an ordinary user?',
		steps: [
			{ title: 'Identify the source', text: 'Management uses VLAN 5 at HQ, VLAN 55 centrally, VLAN 60 in Operations, and VLAN 95 in Finance.' },
			{ title: 'Find the policy', text: 'SSH-MGMT is the documented ACL name for administrative access. VLAN separation and an ACL policy have different jobs.' },
			{ title: 'Compare two clients', text: 'Use one client in an authorized management network and one in a user network to examine the intended access boundary.' },
			{ title: 'Correlate the evidence', text: 'Check the device policy and relevant logs. Central NTP and SYSLOG are documented at 192.168.50.6 and 192.168.50.7.' },
		],
		expected: 'The documented policy restricts SSH to management networks. Exact permitted hosts and applied rules must be established from the device configuration.',
		verify: ['Inspect where SSH-MGMT is applied and which source networks it matches.', 'Test authorized and unauthorized source networks in the lab.', 'Record the policy result and logs; do not infer a pass from the VLAN name alone.'],
		source: networkResources.documentation,
	},
];

export const networkSourceNotes = [
	{
		title: 'Finance DHCP address',
		text: 'The addressing table places 192.168.95.7 in VLAN 95, whose documented subnet is 172.16.95.0/24. Verify the server interface and DHCP scope in the project file before reproducing this part.',
		source: networkSourceUrl('Corporate Multi-Zone Network – IP Addressing Table', [55, 66]),
	},
	{
		title: 'Hub endpoints',
		text: 'The central addressing table lists hub endpoints 10.255.0.1 and 10.255.1.1. The branch documentation also names .5 and .9 hub endpoints. The diagram therefore shows logical hub relationships without asserting one definitive tunnel-address plan.',
		source: networkResources.documentation,
	},
	{
		title: 'Design expectations and lab evidence',
		text: 'The repository includes design documents, a topology image, and a Packet Tracer file. The walkthroughs interpret those documents. Device configurations have not been exported or executed here, and no captured command output or failover measurements accompany these scenarios.',
		source: `${networkSource.repository}/tree/${networkSource.revision}`,
	},
] as const;
