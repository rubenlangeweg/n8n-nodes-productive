module.exports = {
	root: true,
	parser: '@typescript-eslint/parser',
	parserOptions: {
		ecmaVersion: 2020,
		sourceType: 'module',
	},
	extends: [
		'eslint:recommended',
		'plugin:@typescript-eslint/recommended',
		'plugin:n8n-nodes-base/community',
	],
	ignorePatterns: ['dist/**', 'node_modules/**'],
	rules: {
		'n8n-nodes-base/node-param-display-name-wrong-for-dynamic-options': 'off',
		'@typescript-eslint/no-explicit-any': 'warn',
	},
};