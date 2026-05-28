import eslintConfigNext from "@next/eslint-plugin-next";
import eslintConfigCodely from "eslint-config-codely";
import globals from "globals";

export default [
	...eslintConfigCodely.course,
	{
		ignores: [
			"**/node_modules/**",
			"**/.next/**",
			"**/out/**",
			"**/dist/**",
			"**/coverage/**",
		],
	},
	{
		files: ["**/*.ts"],
		rules: {
			"@typescript-eslint/explicit-function-return-type": "error",
			"@typescript-eslint/switch-exhaustiveness-check": "off",
		},
	},
	{
		files: ["apps/**/*.{ts,tsx}"],
		...eslintConfigNext.configs.recommended,
		plugins: {
			"@next/next": eslintConfigNext,
		},
		settings: {
			react: {
				version: "detect",
			},
		},
		languageOptions: {
			parserOptions: {
				ecmaFeatures: {
					jsx: true,
				},
			},
			globals: {
				...globals.browser,
			},
		},
	},
	{
		files: ["apps/**/*.tsx"],
		rules: {
			"import/no-unresolved": "off",
			camelcase: "off",
		},
	},
];
