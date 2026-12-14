import { resolve } from 'node:path';
import { coverageConfigDefaults, type CoverageV8Options } from 'vitest/config';

const LIB_SRC_DIR = resolve(import.meta.dirname, '../../src');

export const LUME_COVERAGE_EXCLUDE = [
    ...coverageConfigDefaults.exclude,
    '**/*.test.{js,ts}',
    '**/*.spec.{js,ts,tsx}',
    '**/*.stories.{js,ts}',
    '**/*.d.ts',
    '**/__tests__/**',
    '**/index.ts',
    '**/plugin.ts',
    '**/types.ts',
    '**/*.types.ts',
    '**/types/**',
    '**/docs/**',
    '**/playground/**',
    '**/next/**',
];

export function createCoverageConfig(): CoverageV8Options & { provider: 'v8' } {
    const isSharded = process.argv.some(arg => arg.startsWith('--shard'));

    return {
        provider: 'v8',
        reportsDirectory: './test/coverage',
        reporter: ['text', 'json-summary', 'html'],
        include: [`${LIB_SRC_DIR}/**/*.{ts,vue}`],
        exclude: LUME_COVERAGE_EXCLUDE,
        allowExternal: true,
        ...(!isSharded
            ? {
                  thresholds: {
                      statements: 90,
                      branches: 90,
                      functions: 85,
                      lines: 90,
                  },
              }
            : {}),
    };
}
