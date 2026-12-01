// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

const importacoesDoDominio = {
  patterns: [
    {
      regex: '^(?!(?:@/orcamento(?:/|$)|\\./))|(?:^|/)\\.\\.(?:/|$)',
      message: 'Importe apenas arquivos de src/orcamento.',
    },
  ],
};

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/**', '.expo/**'],
  },
  {
    files: ['src/orcamento/**'],
    rules: {
      'no-restricted-imports': ['error', importacoesDoDominio],
      'no-restricted-globals': [
        'error',
        'window',
        'document',
        'localStorage',
        'navigator',
        'fetch',
        'process',
        'require',
      ],
    },
  },
  {
    files: ['src/orcamento/**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              ...importacoesDoDominio.patterns[0],
              regex:
                '^(?!(?:vitest$|@/orcamento(?:/|$)|\\./))|(?:^|/)\\.\\.(?:/|$)',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**'],
    ignores: ['src/orcamento/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(?:^|/)orcamento/(?!index(?:\\.[cm]?[jt]sx?)?$).+',
              message: 'Use a API pública em @/orcamento.',
            },
          ],
        },
      ],
    },
  },
  prettierConfig,
]);
