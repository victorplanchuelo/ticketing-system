import { Uuid } from "@rvallecano/shared";

import { DomainEvent } from "./DomainEvent";

class SeatReserved extends DomainEvent {
	constructor(aggregateId: Uuid, correlationId: Uuid, occurredAt?: Date) {
		super(aggregateId, correlationId, occurredAt);
	}

	get eventName(): string {
		return "seat.reserved";
	}

	toPayload(): Record<string, unknown> {
		return { seatNumber: "A-12" };
	}
}

describe("DomainEvent", () => {
	it("serializes mandatory event fields", () => {
		const aggregateId = Uuid.random();
		const correlationId = Uuid.random();
		const occurredAt = new Date("2026-05-28T10:00:00.000Z");
		const event = new SeatReserved(aggregateId, correlationId, occurredAt);

		expect(event.toPrimitives()).toEqual({
			eventName: "seat.reserved",
			aggregateId: aggregateId.toString(),
			timestamp: occurredAt.toISOString(),
			correlationId: correlationId.toString(),
			payload: { seatNumber: "A-12" },
		});
	});
});
