/** @type {import('jest').Config} */
module.exports = {
	testEnvironment: "node",
	testTimeout: 10000,
	maxWorkers: 1,
	testMatch: ["**/*.test.ts"],
	testPathIgnorePatterns: ["/node_modules/", "\\.ci\\.test\\.ts$"],
	transform: {
		"^.+\\.ts$": [
			"@swc/jest",
			{
				sourceMaps: true,
				jsc: {
					parser: {
						syntax: "typescript",
						decorators: true,
					},
					transform: {
						legacyDecorator: true,
						decoratorMetadata: true,
					},
				},
			},
		],
		"^.+\\.m?js$": "@swc/jest",
	},
	transformIgnorePatterns: [
		"/node_modules/.pnpm/(?!(uuid@|nanoid@|@faker-js\\+faker@|@codelytv\\+mcp-client@|@modelcontextprotocol\\+sdk@))",
	],
};
