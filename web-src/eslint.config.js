import js from '@eslint/js'
import typescript from '@typescript-eslint/eslint-plugin'
import { defineConfig } from 'eslint/config'
import hooks from 'eslint-plugin-react-hooks'
import refresh from 'eslint-plugin-react-refresh'
import globals from 'globals'

export default defineConfig(
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      typescript.configs['flat/recommended'],
      hooks.configs.flat.recommended,
    ],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-refresh': refresh },
    rules: { 'react-refresh/only-export-components': 'warn' },
  },
  {
    files: ['tests/**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
)
