// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const eslintConfigPrettier = require('eslint-config-prettier');

/** Sufijos de archivo que siempre se importan a través de su barril (index.ts). */
const BARREL_SUFFIXES =
  'component|page|store|service|routes|validator|messages|adapter|repository|interactor|mapper|usecase|rules|model|entity|request|response|interceptor|config';

/** Patrones que prohíben saltarse un barril. */
const DEEP_IMPORT_PATTERNS = [
  {
    regex: `^@presentation/.+\\.(${BARREL_SUFFIXES})$`,
    message: 'Importa desde el barril (index.ts) de la carpeta, no desde el archivo.',
  },
  {
    regex: `^\\.\\./.*\\.(${BARREL_SUFFIXES})$`,
    message: 'Importa desde el barril (index.ts) de la carpeta, no desde el archivo.',
  },
];

/** Mensaje para las importaciones que rompen la dirección de dependencias entre capas. */
const LAYER_MESSAGE =
  'Arquitectura por capas: presentation -> application -> domain; infrastructure implementa application.';

/**
 * Construye la regla `no-restricted-imports` combinando las restricciones de barriles
 * con las propias de cada capa (en flat config una regla se reemplaza, no se fusiona).
 */
const restrictedImports = ({ paths = [], patterns = [] } = {}) => [
  'error',
  { paths, patterns: [...DEEP_IMPORT_PATTERNS, ...patterns] },
];

const forbid = (names, message = LAYER_MESSAGE) => names.map((name) => ({ name, message }));
const forbidPrefix = (prefix, message = LAYER_MESSAGE) => ({ regex: `^${prefix}/`, message });

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
  {
    files: ['src/app/**/*.ts'],
    rules: { 'no-restricted-imports': restrictedImports() },
  },
  {
    files: ['src/app/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': restrictedImports({
        paths: forbid(['@application', '@infrastructure', '@presentation']),
        patterns: [
          forbidPrefix('@presentation'),
          forbidPrefix('@angular', 'La capa domain no depende de Angular.'),
        ],
      }),
    },
  },
  {
    files: ['src/app/application/**/*.ts'],
    rules: {
      'no-restricted-imports': restrictedImports({
        paths: forbid(['@infrastructure', '@presentation']),
        patterns: [forbidPrefix('@presentation')],
      }),
    },
  },
  {
    files: ['src/app/infrastructure/**/*.ts'],
    rules: {
      'no-restricted-imports': restrictedImports({
        paths: forbid(['@presentation']),
        patterns: [forbidPrefix('@presentation')],
      }),
    },
  },
  {
    files: ['src/app/presentation/**/*.ts'],
    rules: {
      'no-restricted-imports': restrictedImports({
        paths: [
          ...forbid(['@infrastructure'], 'La presentación usa los casos de uso de @application.'),
          {
            name: '@presentation',
            message: 'Dentro de presentation importa el barril concreto para evitar ciclos.',
          },
        ],
      }),
    },
  },
  {
    files: ['src/app/app.ts', 'src/app/app.config.ts'],
    rules: {
      'no-restricted-imports': restrictedImports({
        paths: [
          ...['@presentation', '@presentation/shared'].map((name) => ({
            name,
            message:
              'Importa el barril concreto (p. ej. @presentation/shared/components/snackbar): el barril completo arrastra componentes diferidos al bundle inicial.',
          })),
        ],
      }),
    },
  },
  eslintConfigPrettier,
]);
