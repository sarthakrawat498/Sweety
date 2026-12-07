import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: ['client/sweety/dist', 'server/dist', 'server/src/generated'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['prisma.config.ts', 'prisma/**/*.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },
)
