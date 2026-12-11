import AxeBuilder from '@axe-core/playwright';
import { test } from '@playwright/experimental-ct-vue2';
import { type Page, type PageScreenshotOptions } from '@playwright/test';

export interface AccessibilityConfig {
    exclude?: string;
    include?: string;
    disabledRules?: string | Array<string>;
    fixme?: string | boolean;
}

export class LumeTestUtility {
    constructor(
        public readonly page: Page,
        public readonly testType: string
    ) {}

    async expectToMatchPageSnapshot(
        options?: PageScreenshotOptions,
        waitForState?: Parameters<Page['waitForLoadState']>[0]
    ) {
        if (this.testType === 'a11y') {
            return;
        }

        const screenshotOptions: PageScreenshotOptions = options ?? { fullPage: true, animations: 'disabled' };

        await test.step('Visual snapshot', async () => {
            await this.page.waitForFunction(() => document.fonts.ready);

            if (waitForState) {
                await this.page.waitForLoadState(waitForState);
            }

            test.expect.soft(await this.page.screenshot(screenshotOptions)).toMatchSnapshot();
        });
    }

    async expectToBeAccessible(config?: AccessibilityConfig) {
        if (this.testType === 'visual') {
            return;
        }

        await test.step('Accessibility scan', async () => {
            let extraDisabledRules: Array<string> = [];
            if (Array.isArray(config?.disabledRules)) {
                extraDisabledRules = config.disabledRules;
            } else if (config?.disabledRules) {
                extraDisabledRules = [config.disabledRules];
            }

            const axeBuilder = new AxeBuilder({ page: this.page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
                .disableRules([
                    'document-title',
                    'landmark-one-main',
                    'page-has-heading-one',
                    'region',
                    ...extraDisabledRules,
                ]);

            if (config?.exclude) {
                axeBuilder.exclude(config.exclude);
            }

            if (config?.include) {
                axeBuilder.include(config.include);
            }

            const result = await axeBuilder.analyze();

            if (result.violations.length === 0) {
                return;
            }

            if (config?.fixme) {
                test.info().annotations.push({
                    type: 'fixme',
                    description: typeof config.fixme === 'string' ? config.fixme : 'Accessibility violation',
                });
            } else {
                test.expect.soft(result.violations).toEqual([]);
            }
        });
    }

    async expectToPass(options?: {
        snapshotOptions?: PageScreenshotOptions;
        snapshotWaitForState?: 'load' | 'domcontentloaded' | 'networkidle';
        a11yConfig?: AccessibilityConfig;
    }) {
        await this.expectToMatchPageSnapshot(options?.snapshotOptions, options?.snapshotWaitForState);
        await this.expectToBeAccessible(options?.a11yConfig);
    }
}
