import { test as base } from '@playwright/experimental-ct-vue2';
import { LumeTestUtility } from './lume-test-utility';

export interface LumeTestOptions {
    testType: 'visual' | 'a11y' | 'all';
}

interface LumeTestFixtures {
    lumeTestUtility: LumeTestUtility;
}

export const test = base.extend<LumeTestFixtures & LumeTestOptions>({
    testType: [(process.env.LUME_TEST_TYPE as LumeTestOptions['testType']) || 'all', { option: true }],

    lumeTestUtility: async ({ page, testType }, use) => {
        await page.mouse.move(0, 0);
        const lumeTestUtility = new LumeTestUtility(page, testType);

        await use(lumeTestUtility);
        await page.mouse.move(0, 0);
    },
});
