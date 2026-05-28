import { v4 as uuidv4, validate as validateUuid } from "uuid";

export class Uuid {
	private constructor(private readonly value: string) {}

	static create(value: string): Uuid {
		if (!validateUuid(value)) {
			throw new Error(`Invalid UUID: ${value}`);
		}

		return new Uuid(value);
	}

	static random(): Uuid {
		return new Uuid(uuidv4());
	}

	toString(): string {
		return this.value;
	}

	equals(other: Uuid): boolean {
		return this.value === other.value;
	}
}
