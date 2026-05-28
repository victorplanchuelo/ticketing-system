export abstract class Command {
	abstract readonly commandName: string;
}

export abstract class Query<_TResult> {
	abstract readonly queryName: string;
}

export interface CommandHandler<TCommand extends Command> {
	handle(command: TCommand): Promise<void>;
}

export interface QueryHandler<TQuery extends Query<TResult>, TResult> {
	handle(query: TQuery): Promise<TResult>;
}
