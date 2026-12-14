import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/experimental-ct-vue2';
import { setDefaultResultOrder } from 'node:dns';
import { resolve } from 'node:path';
import VueBetterDefine from '@vue-macros/better-define/vite';
import vue from '@vitejs/plugin-vue2';
import type { UserConfig } from 'vite';

import { type LumeTestOptions } from '../lib/test/playwright';

const MAX_NUMBER_RETRY_ATTEMPTS = 2;

setDefaultResultOrder('ipv4first');

const baseConfig: PlaywrightTestConfig<LumeTestOptions> = {
    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome'],
                viewport: { width: 1280, height: 720 },
            },
        },
    ],
};

export default defineConfig<LumeTestOptions>({
    ...baseConfig,
    testDir: '../lib/src',
    snapshotDir: './playwright/__snapshots__',
    snapshotPathTemplate: '{testDir}/{testFileDir}/__snapshots__/{testName}.{projectName}-{platform}{ext}',
    timeout: 15 * 1000,
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? MAX_NUMBER_RETRY_ATTEMPTS : 0,
    workers: process.env.CI ? 3 : undefined,
    reporter: process.env.CI ? [['line'], ['blob']] : [['line'], ['html', { open: 'never' }]],
    testMatch: /\.visual\.spec\.tsx$/,
    use: {
        trace: 'on-first-retry',
        video: process.env.CI ? 'off' : 'on-first-retry',
        ctPort: 3102,
        ctViteConfig: {
            define: {
                __VUE_VERSION__: 2,
            },
            css: {
                preprocessorOptions: {
                    scss: {
                        api: 'modern-compiler',
                    },
                },
            },
            plugins: [VueBetterDefine({ version: 2 }), vue()],
            resolve: {
                alias: {
                    '@': resolve(import.meta.dirname, '../lib/src'),
                    '@test': resolve(import.meta.dirname, '../lib/test'),
                    '@adyen/lume': resolve(import.meta.dirname, '../lib/src/index.ts'),
                    vue: resolve(import.meta.dirname, './node_modules/vue'),
                },
            },
        } satisfies UserConfig,
    },
    expect: {
        toMatchSnapshot: {
            threshold: 0.08,
        },
    },
});
