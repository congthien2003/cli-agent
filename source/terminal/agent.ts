import {
	BaseParticipant,
	UserMessageItem,
	FunctionCallItem,
	AgenticEnvironment,
	ModelContext,
	FunctionCallOutputItem,
	DeveloperMessageItem,
	Tool,
	runInference,
	executeFunctionCall,
} from '@mozaik-ai/core';

export class TerminalAgent extends BaseParticipant {
	private pendingCalls = new Set<string>();

	constructor(
		private readonly environment: AgenticEnvironment,
		private readonly context: ModelContext,
		private readonly tools: Tool[],
	) {
		super();
	}

	override onMessage(message: string): void {
		const developerMessage = DeveloperMessageItem.create(
			`You are a terminal agent. You can run commands in the terminal to help the user with their request.`,
		);

		this.context
			.addContextItem(developerMessage)
			.addContextItem(UserMessageItem.create(message));

		const inferenceParams = {
			model: 'gpt-5-4-mini',
			tools: this.tools,
			context: this.context,
			environment: this.environment,
			caller: this,
		}
		runInference(inferenceParams);
	}

	override onFunctionCall(item: FunctionCallItem) {
		this.pendingCalls.add(item.callId);
		this.context.addContextItem(item);
		const tool = this.tools.find(tool => tool.name === item.name);

		if (!tool) {
			throw new Error(`Tool ${item.name} not found`);
		}
		executeFunctionCall(this.environment, item, tool, this);
	}

	override onFunctionCallOutput(item: FunctionCallOutputItem) {
		this.context.addContextItem(item);
		this.pendingCalls.delete(item.callId);
		if (this.pendingCalls.size === 0) {

			const inferenceParams = {
				model: 'gpt-5-4-mini',
				tools: this.tools,
				context: this.context,
				environment: this.environment,
				caller: this,
			}
			runInference(inferenceParams);
		}
	}
}
