// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { globalIgnores } from 'eslint/config'


const FEATURES = ['admin', 'blog', 'home', 'maze-creator', 'trajectory']

// feature からは、自分以外の feature を import させない。
// shared / presentation / helper のような共通層は、どの feature にも依存させない。
const restrictFeatures = (files, features, message) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      { patterns: features.map((f) => ({ group: [`**/${f}/**`], message })) },
    ],
  },
})

const featureBoundaries = [
  ...FEATURES.map((self) =>
    restrictFeatures(
      [`src/${self}/**/*.{ts,tsx}`],
      FEATURES.filter((f) => f !== self),
      'feature 間で import しないでください。共有したいものは shared/ か presentation/ に移してください。',
    ),
  ),
  restrictFeatures(
    ['src/{shared,presentation,helper}/**/*.{ts,tsx}'],
    FEATURES,
    '共通層から feature へ依存しないでください。',
  ),
]

export default tseslint.config([
  globalIgnores(['dist', 'src/maze-creator/wasm/pkg', 'worker-configuration.d.ts']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  ...featureBoundaries,
], storybook.configs["flat/recommended"]);
