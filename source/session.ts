import {
	AgenticEnvironment,
	BaseParticipant,
	ModelContext,
	sendMessage
} from '@mozaik-ai/core';
import {terminalTools} from './terminal/tools.js';
import {TerminalAgent} from './terminal/agent.js';
import {UIUpdater} from './ui-updater.js';

export type AgentSession = {
	send: (message: string) => void;
};

export type AgentListeners = {
	onAssistantText: (text: string) => void;
	onFunctionCall?: (name: string) => void;
};

export function createAgentSession(listeners: AgentListeners): AgentSession {

	const context = ModelContext.create('cli-agent');

	const environment = new AgenticEnvironment();
	const agent = new TerminalAgent(
		environment,
		context,
		terminalTools,
	);
	const uiUpdater = new UIUpdater(listeners);
	const user = new BaseParticipant();

	agent.join(environment);
	uiUpdater.join(environment);
	user.join(environment);

	return {
		send: (message: string) => sendMessage(environment, message, user),
	};
}
