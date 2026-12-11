import LumeBarChartEmptyExample from './__tests__/lume-bar-chart-empty-example.vue';
import LumeBarChartGroupedExample from './__tests__/lume-bar-chart-grouped-example.vue';
import LumeBarChartHorizontalExample from './__tests__/lume-bar-chart-horizontal-example.vue';
import LumeBarChartMissingDataPointsExample from './__tests__/lume-bar-chart-missing-data-points-example.vue';
import LumeBarChartStackedExample from './__tests__/lume-bar-chart-stacked-example.vue';
import LumeBarChartVerticalExample from './__tests__/lume-bar-chart-vertical-example.vue';
import { moveMouseToElementCenter, setSurfaceTheme, test } from '@test/playwright';

test.describe('LumeBarChart', () => {
    test('vertical', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeBarChartVerticalExample />);

        await test.expect(component.locator('[data-j-lume-bar]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('horizontal', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeBarChartHorizontalExample />);

        await test.expect(component.locator('[data-j-lume-bar]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('grouped', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeBarChartGroupedExample />);

        await test.expect(component.locator('[data-j-lume-bar]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('stacked', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeBarChartStackedExample />);

        await test.expect(component.locator('[data-j-lume-bar]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('missing data points', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeBarChartMissingDataPointsExample />);

        await test.expect(component.locator('[data-j-lume-bar]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('empty', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeBarChartEmptyExample />);

        await test.expect(component.locator('[data-j-chart-container]')).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('grouped hover tooltip', async ({ mount, page, lumeTestUtility }) => {
        const component = await mount(<LumeBarChartGroupedExample />);

        const overlay = component.locator('[data-j-lume-overlay-group]').nth(2);
        await test.expect(overlay).toBeVisible();
        await moveMouseToElementCenter(page, overlay);
        await test.expect(page.locator('[data-j-tooltip]')).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('tinted surface theme', async ({ mount, page, lumeTestUtility }) => {
        await setSurfaceTheme(page, '#f7f8f9');
        const component = await mount(<LumeBarChartStackedExample />);

        await test.expect(component.locator('[data-j-lume-bar]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });
});
