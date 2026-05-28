import { Uuid } from "./Uuid";

describe("Uuid", () => {
	it("creates a valid uuid from a known value", () => {
		const id = Uuid.create("550e8400-e29b-41d4-a716-446655440000");

		expect(id.toString()).toBe("550e8400-e29b-41d4-a716-446655440000");
	});

	it("generates random uuids", () => {
		const id = Uuid.random();

		expect(id.toString()).toMatch(
			/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
		);
	});

	it("rejects invalid uuids", () => {
		expect(() => Uuid.create("not-a-uuid")).toThrow("Invalid UUID");
	});
});
