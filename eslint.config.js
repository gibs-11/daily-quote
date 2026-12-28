import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Layer boundaries from the design spec, §7.1.
const restrictImports = (layer, pattern) => ({
  files: [`src/${layer}/**`],
  rules: {
    'no-restricted-imports': [
      'error',
      { patterns: [{ message: `Not allowed in the ${layer} layer.`, ...pattern }] },
    ],
  },
});
const forbidImports = (layer, group) => restrictImports(layer, { group });

const reactImports = ['react', 'react-*', 'react-router'];
const dexieImports = ['dexie', 'dexie-*'];

// Anything that is not a "./" path, or that climbs out with "..".
const outsideOwnFolder = '^(?!\\./)|(^|/)\\.\\.(/|$)';

const noHiddenInputs = [
  {
    selector: "NewExpression[callee.name='Date'][arguments.length=0]",
    message: 'Use the injected Clock.',
  },
];

export default defineConfig(
  globalIgnores(['dist', 'dev-dist']),
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  { languageOptions: { globals: globals.browser } },
  restrictImports('domain', { regex: outsideOwnFolder }),
  forbidImports('application', [
    '**/infrastructure/**',
    '**/ui/**',
    ...reactImports,
    ...dexieImports,
  ]),
  forbidImports('ui', ['**/infrastructure/**', ...dexieImports]),
  forbidImports('infrastructure', ['**/ui/**', 'react', 'react-*']),
  {
    files: ['src/domain/**', 'src/application/**'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Date', property: 'now', message: 'Use the injected Clock.' },
        { object: 'Math', property: 'random', message: 'Use the injected RandomSource.' },
      ],
      'no-restricted-syntax': ['error', ...noHiddenInputs],
    },
  },
  {
    files: ['src/domain/**'],
    rules: {
      'no-restricted-globals': [
        'error',
        'window',
        'document',
        'navigator',
        'localStorage',
        'indexedDB',
        'fetch',
      ],
      // Repeats the shared selectors: a later block replaces a rule's options.
      'no-restricted-syntax': [
        'error',
        ...noHiddenInputs,
        { selector: 'ImportExpression', message: 'No dynamic imports in the domain layer.' },
      ],
    },
  },
);
