import { defineConfig } from '@playwright/experimental-ct-vue';
import { setDefaultResultOrder } from 'node:dns';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';

import { type LumeTestOptions } from '../lib/test/playwright';
import vue2PlaywrightConfiguration from '../vue2/playwright.integration.config.mts';

setDefaultResultOrder('ipv4first');

const vue3Require = createRequire(resolve(import.meta.dirname, './node_modules/vue/package.json'));

export default defineConfig<LumeTestOptions>({
    ...vue2PlaywrightConfiguration,
    use: {
        ...vue2PlaywrightConfiguration.use,
        ctPort: 3103,
        ctViteConfig: {
            define: {
                __VUE_VERSION__: 3,
            },
            css: {
                preprocessorOptions: {
                    scss: {
                        api: 'modern-compiler',
                    },
                },
            },
            plugins: [vue()],
            resolve: {
                alias: {
                    '@': resolve(import.meta.dirname, '../lib/src'),
                    '@test': resolve(import.meta.dirname, '../lib/test'),
                    '@adyen/lume': resolve(import.meta.dirname, '../lib/src/index.ts'),
                    '@playwright/experimental-ct-vue2': '@playwright/experimental-ct-vue',
                    '@vue/compiler-dom': vue3Require.resolve('@vue/compiler-dom'),
                    vue: resolve(import.meta.dirname, './node_modules/vue'),
                },
            },
        },
    },
});
