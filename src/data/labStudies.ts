import { fact, step, type ProjectStudy } from './studyTypes';
import { sourceLink } from './studySources';

const aion = (path: string, label: string) => sourceLink('aion', path, label);
const aionOverview = aion('README.md', 'AION architecture overview');
const aionLive = aion('src/hooks/useLiveAPI.ts', 'Live session implementation');
const aionHome = aion('src/tools/implementations/smartHome.ts', 'Smart-home tool implementation');
const nexus = (path: string, label: string) => sourceLink('nexus', path, label);
const nexusLive = nexus('src/services/nexusLiveService.ts', 'Live session and tool handling');
const nexusHome = nexus('src/services/haService.ts', 'Home Assistant service');

const architecture = sourceLink('delego', 'docs/architecture.md', 'Delego architecture');
const security = sourceLink('delego', 'docs/security.md', 'Permissions and data access');
const gateway = sourceLink('delego', 'docs/model-gateway.md', 'Model gateway');

export const labStudies: readonly ProjectStudy[] = [
	{
		slug: 'delego', section: 'labs', title: 'Delego', kicker: 'AI agents for Windows', kind: 'pipeline',
		summary: 'Delego is a local-first Windows app for managing AI agents. Assign work, follow progress and review what an agent can publish from one workspace.',
		facts: [fact('platform', 'Windows 11'), fact('engine', 'Rust'), fact('run history', 'SQLite')],
		exploreTitle: 'Who can send the report?',
		exploreIntro: 'Follow the decisions between asking an agent to prepare a report and letting it share a copy.',
		modules: [
			{
				id: 'delego-input', label: 'Workspace', title: 'Choose what the agent can read',
				summary: 'A report starts with selected documents. The workspace policy limits which providers may receive their contents.',
				facts: [fact('Input', 'Selected sources'), fact('Model options', 'Local or hosted')],
				decision: { title: 'Where does the text go?', text: 'A Windows app can still call a hosted model. Check the provider and the workspace rules before using private documents.' },
				sources: [gateway, security],
			},
			{
				id: 'delego-approval', label: 'Approval', title: 'Review the exact copy and destination',
				summary: 'The proposed publication identifies the report version, the account and the destination. Delego ties the decision to those details.',
				facts: [fact('Review', 'Report version and recipient'), fact('Confirmation', 'Native Windows prompt')],
				decision: { title: 'A changed report needs a new decision', text: 'If the agent revises the report after review, the earlier approval cannot authorize the new version.' },
				sources: [architecture, security],
			},
			{
				id: 'delego-record', label: 'Run history', title: 'Check what actually happened',
				summary: 'The run history separates permission to send from evidence that the destination received the report.',
				facts: [fact('Local record', 'Event ledger'), fact('Publication evidence', 'Receipt')],
				decision: { title: 'Avoid duplicate sends', text: 'If a response is lost, check the destination before attempting another publication.' },
				sources: [architecture],
			},
		],
		scenarios: [
			{
				id: 'delego-draft', label: 'Prepare a draft', title: 'Review a report privately',
				question: 'Can I check the sources before sharing anything with a recipient?',
				steps: [
					step('Pick the inputs', 'Select the workspace documents and check which model may process them.'),
					step('Build the report', 'The agent assembles a version with references to its sources.'),
					step('Review the claims', 'Compare each conclusion with the cited passage before deciding whether to publish.'),
				],
				outcome: 'You have a report to review. Publishing it is a separate action.',
				verify: ['Check the source references.', 'Inspect the model context for unexpected inputs.'], sources: [architecture, gateway],
			},
			{
				id: 'delego-recovery', label: 'A send times out', title: 'Resolve an uncertain delivery',
				question: 'What if the connection drops just after the recipient gets the report?',
				steps: [
					step('Identify the attempt', 'Find the approved report version and destination in the run history.'),
					step('Check for a receipt', 'Look for confirmation that the destination accepted the report.'),
					step('Resolve uncertainty', 'If the local record is incomplete, compare it with the destination before deciding whether a retry is safe.'),
				],
				outcome: 'A timeout alone leaves delivery uncertain. Sending again immediately could create a duplicate.',
				verify: ['Match the receipt to the approved version.', 'Check the destination for duplicate copies.'], sources: [architecture],
			},
		],
		evidence: 'These walkthroughs illustrate the evidence report and approved publication workflows in the Delego architecture.',
		notes: [{ title: 'Scope of the walkthrough', text: 'This page illustrates the design. It does not read your files, call a model or send a report.' }],
		resources: [architecture, security, gateway],
	},
	{
		slug: 'aion', section: 'labs', title: 'AION', kicker: 'Voice and simulated devices', kind: 'pipeline',
		summary: 'Follow a voice interaction through audio capture, a live AI session, and the tool registry that updates the interface. Explore which actions change local UI state and which depend on external services.',
		facts: [fact('interface', 'React'), fact('state model', 'Zustand'), fact('interaction', 'Live audio')],
		exploreTitle: 'Follow an interaction through AION.', exploreIntro: 'This walkthrough is based on source code. It opens no microphone and makes no AI requests.',
		modules: [
			{ id: 'aion-audio', label: 'Audio input & output', title: 'Capture and playback are separate responsibilities', summary: 'The architecture uses audio worklets and an audio manager for microphone capture and playback. Live-session messages drive audio and transcription updates.',
				facts: [fact('Input', 'PCM audio capture'), fact('Playback', 'Received audio scheduled through the audio layer'), fact('Interruption', 'Live interruption messages handled by the session hook'), fact('Dependency', 'Browser audio support and user microphone permission')], decision: { title: 'Treat interruption as a state transition', text: 'A voice interface must account for an interrupted response as well as normal completion. The hook has an explicit interruption path; its real-time quality still needs runtime testing.' }, sources: [aionOverview, aionLive] },
			{ id: 'aion-session', label: 'Live AI session', title: 'Connection state coordinates the interaction', summary: 'useLiveAPI opens a Gemini live connection, handles messages and errors, and distinguishes an intentional disconnect from reconnect behavior.',
				facts: [fact('Session owner', 'useLiveAPI hook'), fact('Session input', 'Audio and system context'), fact('Session output', 'Audio, transcription and tool calls'), fact('External dependency', 'Configured Gemini API access')], decision: { title: 'The interface is not the service', text: 'A rendered UI does not establish that the API session is connected. Connection, audio, and tool outcomes each need their own observable state.' }, sources: [aionLive] },
			{ id: 'aion-tools', label: 'Tools & UI state', title: 'Named tools connect model requests to application behavior', summary: 'The registry exposes tool declarations to the session. Tool calls are dispatched locally and their responses are sent back to the session.',
				facts: [fact('Registry', 'Named declarations and tool execution'), fact('UI state', 'Zustand UI store'), fact('Smart-home behavior', 'Updates the simulated device state'), fact('Visual result', 'Opens the smart-home panel')], decision: { title: 'A simulated control is still a useful prototype', text: 'controlSmartHome updates the UI store; it does not call an external home-automation API. The study preserves this distinction instead of presenting a simulated device as physical hardware.' }, sources: [aion('src/tools/registry.ts', 'Tool registry'), aionHome] },
		],
		scenarios: [
			{ id: 'aion-voice-turn', label: 'Follow a voice turn', title: 'From captured audio to a response', question: 'Which parts need to work for a complete voice exchange?',
				steps: [step('Input permission', 'The running application needs microphone access and working audio capture.'), step('Live connection', 'The session must connect using its configured API access.'), step('Incoming response', 'The message handler processes audio and text updates.'), step('Playback or interruption', 'The interface must handle both a completed response and an interruption.')],
				outcome: 'A complete turn crosses the browser audio layer and an external service. The website does not claim measured latency or runtime reliability.', verify: ['Check permission and audio-device state.', 'Observe connected, error, and disconnected states.', 'Test an interrupted turn as well as a completed one.'], sources: [aionLive, aionOverview] },
			{ id: 'aion-home-control', label: 'Change a smart-home control', title: 'Trace a simulated device action', question: 'What actually changes when controlSmartHome runs?',
				steps: [step('Tool arguments', 'The tool receives a device, action, and optional value.'), step('Store update', 'It calls updateSmartHomeDevice on the UI store.'), step('Panel selection', 'It selects the smart-home content panel.'), step('Tool response', 'It returns a message describing the dispatched action.')],
				outcome: 'The implementation demonstrates tool-driven UI state. It does not provide evidence that a physical light, thermostat, or lock changed.', verify: ['Compare the tool arguments with the displayed state.', 'Inspect the UI-store update.', 'Keep simulated actions distinct from hardware integration.'], sources: [aionHome] },
			{ id: 'aion-disconnect', label: 'The connection drops', title: 'Keep an intentional stop distinct from a reconnect', question: 'Why does the session track how it disconnected?',
				steps: [step('Detect the change', 'The hook handles service error and close paths.'), step('Determine intent', 'An intentional disconnect is tracked separately.'), step('Coordinate cleanup', 'Audio and session references need to follow the connection state.'), step('Resume carefully', 'The reconnect path can include recent message context in its system instruction.')],
				outcome: 'Connection recovery is part of the source design. Its success depends on the service, browser, and audio environment used for the test.', verify: ['Compare user-requested stop with an unexpected loss.', 'Check for duplicate audio or sessions after recovery.', 'Confirm the visible connection status matches the result.'], sources: [aionLive] },
		],
		evidence: 'Based on the live-session hook, tool registry, and smart-home implementation. No microphone, AI service, or physical device was used in this study.',
		notes: [{ title: 'Prototype boundary', text: 'The README describes smart-home controls as simulated. The inspected implementation updates local UI state; service availability and model configuration remain runtime dependencies.' }],
		resources: [aionOverview, aionLive, aion('src/tools/registry.ts', 'Tool registry'), aionHome], related: { label: 'Compare the Nexus integration model', href: '/labs/nexus/' },
	},
	{
		slug: 'nexus', section: 'labs', title: 'Nexus', kicker: 'Multimodal home automation', kind: 'pipeline',
		summary: 'Explore a multimodal interface that connects live conversation to visual panels, camera interactions, and a configured Home Assistant endpoint. Follow the service boundaries directly in the TypeScript code.',
		facts: [fact('frontend', 'TypeScript / React'), fact('interaction', 'Voice & visual'), fact('home integration', 'HTTP API')],
		exploreTitle: 'Choose a part of the interface.', exploreIntro: 'Nexus has a richer service path than its short README describes. These panels explain the inspected implementation without connecting to it.',
		modules: [
			{ id: 'nexus-live', label: 'Conversation', title: 'One session coordinates voice and tool requests', summary: 'The live service opens a Gemini session, updates connection state, and handles declared tools alongside its audio and visual interactions.',
				facts: [fact('Session', 'nexusLiveService'), fact('Audio', 'Separate audio manager'), fact('Application state', 'Shared AI store'), fact('Configuration', 'Model settings and API access required')], decision: { title: 'Follow the observed state', text: 'Connected, listening, and responding describe different phases. A visible animated interface alone does not establish a successful service connection.' }, sources: [nexusLive, nexus('README.md', 'Local setup overview')] },
			{ id: 'nexus-visual', label: 'Visual & camera panels', title: 'Tools choose how information appears', summary: 'The declared tools include visual panels, charts, generated images, camera state, identified-object overlays, and screen-context queries.',
				facts: [fact('Visual tools', 'display_visual_panel and render_data_chart'), fact('Image path', 'render_hologram_image'), fact('Camera path', 'toggle_camera and object-display tools'), fact('Context', 'Tool access to the currently displayed panel state')], decision: { title: 'Display state and recognition accuracy are separate', text: 'The source shows how results are displayed. A generated image or object overlay is not proof of a correctly recognized real-world object.' }, sources: [nexusLive] },
			{ id: 'nexus-home', label: 'Home Assistant', title: 'A configured endpoint changes the integration boundary', summary: 'HomeAssistantService reads an endpoint URL, bearer token, and entity ID, then uses the Home Assistant states and services HTTP endpoints.',
				facts: [fact('Read state', 'GET /api/states/<entity>'), fact('Request an action', 'POST /api/services/<domain>/<service>'), fact('Configuration', 'URL, token and entity ID in browser localStorage'), fact('Default action', 'toggle; explicit on/off maps to turn_on/turn_off')], decision: { title: 'A service request needs an observed outcome', text: 'Unlike AION’s simulated UI update, this code can call a configured Home Assistant service. A completed request should be followed by checking the entity state.' }, sources: [nexusHome] },
		],
		scenarios: [
			{ id: 'nexus-panel', label: 'Show a chart during a conversation', title: 'Follow a request into a visual panel', question: 'How does a conversational response become visible structured content?',
				steps: [step('Tool declaration', 'The live session receives declarations for visual and chart tools.'), step('Model request', 'The message handler receives a named tool call with its arguments.'), step('Application state', 'The handler dispatches the relevant visual update.'), step('Visible result', 'Inspect the displayed data and labels rather than inferring correctness from the animation.')],
				outcome: 'The implementation provides a path from conversation to panel state. The accuracy of displayed content remains a separate question.', verify: ['Compare requested and displayed content.', 'Check missing or malformed data behavior.', 'Confirm the panel closes or changes when the interaction requires it.'], sources: [nexusLive] },
			{ id: 'nexus-entity', label: 'Follow a Home Assistant request', title: 'From configured entity to HTTP service call', question: 'What information determines the destination and action?',
				steps: [step('Configuration', 'The service requires a URL, token, and entity ID.'), step('Domain and service', 'The entity prefix selects the domain; the requested state selects toggle, turn_on, or turn_off.'), step('HTTP request', 'The service sends the entity ID and bearer authorization to the configured endpoint.'), step('Observed state', 'Read the entity state to confirm the outcome independently of the requested action.')],
				outcome: 'This is a real HTTP integration path when configured. The website sends no request and asks for no token.', verify: ['Use an authorized test entity in the running app.', 'Check the endpoint response and entity state separately.', 'Review browser-storage handling before using sensitive credentials.'], sources: [nexusHome] },
			{ id: 'nexus-camera', label: 'The camera view changes', title: 'Separate capture, interpretation, and display', question: 'What does an object overlay establish about the camera interaction?',
				steps: [step('Camera state', 'The application coordinates camera state with its video manager.'), step('Session context', 'The live-session path handles the multimodal interaction.'), step('Object display', 'Declared tools supply object labels, positions, and related presentation data.'), step('User verification', 'Compare the displayed overlay with the actual image and the requested action.')],
				outcome: 'An overlay demonstrates an interface path. Recognition quality and camera permission behavior must be tested in the actual application.', verify: ['Check camera permission and stop behavior.', 'Inspect whether the overlay matches the frame.', 'Keep incorrect or missing detections visible as limitations.'], sources: [nexusLive] },
		],
		evidence: 'Based on a read-only source review of the live service and Home Assistant implementation. AI sessions, camera capture, and device actions were not executed here.',
		notes: [{ title: 'Credential storage is visible in the code', text: 'The inspected Home Assistant service stores its bearer token in localStorage. This is a prototype design detail to review before deployment; it is not presented as a hardened credential store.' }, { title: 'Setup documentation is brief', text: 'The README is a short AI Studio starter guide. This study therefore cites the implementation for behavior that the README does not explain.' }],
		resources: [nexus('README.md', 'Local setup guide'), nexusLive, nexusHome], related: { label: 'Compare AION’s simulated device controls', href: '/labs/aion/' },
	},
];
