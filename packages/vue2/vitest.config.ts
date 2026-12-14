import VueBetterDefine from '@vue-macros/better-define/vite';
import vue from '@vitejs/plugin-vue2';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

import { createCoverageConfig } from '../lib/test/config/coverage';

export default defineConfig({
    define: {
        __VUE_VERSION__: 2,
    },
    test: {
        globals: true,
        include: ['../lib/src/**/*.test.ts'],
        setupFiles: ['../lib/test/config/setupTests.ts'],
        environment: 'jsdom',
        coverage: createCoverageConfig(),
    },
    resolve: {
        alias: [
            { find: '@', replacement: resolve(import.meta.dirname, '../lib/src') },
            {
                find: '@test',
                replacement: resolve(import.meta.dirname, '../lib/test'),
            },
            {
                find: 'vue',
                replacement: resolve(import.meta.dirname, 'node_modules/vue'),
            },
            {
                find: '@vue/test-utils',
                replacement: resolve(import.meta.dirname, 'node_modules/@vue/test-utils'),
            },
            {
                find: '@testing-library/vue',
                replacement: resolve(import.meta.dirname, 'node_modules/@testing-library/vue'),
            },
        ],
    },
    plugins: [VueBetterDefine({ version: 2 }), vue()],
});
