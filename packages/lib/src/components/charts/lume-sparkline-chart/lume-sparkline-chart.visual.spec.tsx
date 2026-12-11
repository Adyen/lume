import LumeSparklineChartBasicExample from './__tests__/lume-sparkline-chart-basic-example.vue';
import LumeSparklineChartEmptyExample from './__tests__/lume-sparkline-chart-empty-example.vue';
import LumeSparklineChartNegativeValuesExample from './__tests__/lume-sparkline-chart-negative-values-example.vue';
import LumeSparklineChartNullValuesExample from './__tests__/lume-sparkline-chart-null-values-example.vue';
import { moveMouseToElementCenter, test } from '@test/playwright';

test.describe('LumeSparklineChart', () => {
    test('basic', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeSparklineChartBasicExample />);

        await test.expect(component.locator('[data-j-line][d^="M"]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('negative values', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeSparklineChartNegativeValuesExample />);

        await test.expect(component.locator('[data-j-line][d^="M"]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('null values', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeSparklineChartNullValuesExample />);

        await test.expect(component.locator('[data-j-line][d^="M"]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('empty', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeSparklineChartEmptyExample />);

        await test.expect(component.locator('[data-j-chart-container]')).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('hover tooltip', async ({ mount, page, lumeTestUtility }) => {
        const component = await mount(<LumeSparklineChartBasicExample />);

        const overlay = component.locator('[data-j-lume-overlay-group]').nth(2);
        await test.expect(overlay).toBeVisible();
        await moveMouseToElementCenter(page, overlay);
        await test.expect(page.locator('[data-j-tooltip]')).toBeVisible();
        await lumeTestUtility.expectToPass();
    });
});
