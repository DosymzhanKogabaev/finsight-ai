import stylisticTs from '@stylistic/eslint-plugin-ts';
import prettierConfig from 'eslint-config-prettier';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{
		// Игнорируемые пути
		ignores: ['**/node_modules/**', '**/dist/**', 'build/**', '.git/**', '**/*.config.js'],
	},
	{
		files: ['**/*.{ts,tsx}'],
		languageOptions: {
			ecmaVersion: 2020,
			globals: globals.browser,
			parser: tseslint.parser,
			parserOptions: {
				ecmaFeatures: {
					jsx: true,
				},
			},
		},
		plugins: {
			'react-hooks': reactHooks,
			'react-refresh': reactRefresh,
			react: reactPlugin,
			'@stylistic/ts': stylisticTs,
		},
		rules: {
			// Базовые правила
			'max-len': [
				'error',
				{
					code: 120,
					ignoreStrings: true,
					ignoreTemplateLiterals: true,
					ignoreComments: true,
				},
			],
			'no-empty': ['error', { allowEmptyCatch: true }],

			// React Hooks
			'react-hooks/rules-of-hooks': 'error',
			'react-hooks/exhaustive-deps': 'warn',

			// React Refresh
			'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],

			// Disable all formatting rules - let Prettier handle formatting
			...prettierConfig.rules,
		},
	},
);
