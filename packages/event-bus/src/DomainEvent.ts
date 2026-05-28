import { Uuid } from "@rvallecano/shared";

export interface DomainEventPrimitives {
	eventName: string;
	aggregateId: string;
	timestamp: string;
	correlationId: string;
	payload: Record<string, unknown>;
}

export abstract class DomainEvent {
	readonly timestamp: Date;
	readonly correlationId: Uuid;

	protected constructor(
		readonly aggregateId: Uuid,
		correlationId: Uuid,
		occurredAt?: Date,
	) {
		this.correlationId = correlationId;
		this.timestamp = occurredAt ?? new Date();
	}

	abstract get eventName(): string;

	abstract toPayload(): Record<string, unknown>;

	toPrimitives(): DomainEventPrimitives {
		return {
			eventName: this.eventName,
			aggregateId: this.aggregateId.toString(),
			timestamp: this.timestamp.toISOString(),
			correlationId: this.correlationId.toString(),
			payload: this.toPayload(),
		};
	}
}
