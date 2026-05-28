import { DomainEvent } from "./DomainEvent";

export interface EventBus {
	publish(events: DomainEvent[]): Promise<void>;
}

export interface EventHandler<TEvent extends DomainEvent = DomainEvent> {
	subscribedTo(): string[];

	handle(event: TEvent): Promise<void>;
}

export interface EventSubscriber {
	add(handler: EventHandler): void;
}
