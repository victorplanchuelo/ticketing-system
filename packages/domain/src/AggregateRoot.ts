import { DomainEvent } from "@rvallecano/event-bus";
import { Uuid } from "@rvallecano/shared";

export abstract class AggregateRoot {
	private domainEvents: DomainEvent[] = [];

	protected constructor(protected readonly id: Uuid) {}

	get aggregateId(): Uuid {
		return this.id;
	}

	pullDomainEvents(): DomainEvent[] {
		const events = this.domainEvents;
		this.domainEvents = [];

		return events;
	}

	protected record(event: DomainEvent): void {
		this.domainEvents.push(event);
	}
}
