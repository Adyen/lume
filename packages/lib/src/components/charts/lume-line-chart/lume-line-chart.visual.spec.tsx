import LumeLineChartBasicExample from './__tests__/lume-line-chart-basic-example.vue';
import LumeLineChartEmptyExample from './__tests__/lume-line-chart-empty-example.vue';
import LumeLineChartMultipleDatasetsExample from './__tests__/lume-line-chart-multiple-datasets-example.vue';
import LumeLineChartMultipleDatasetsWithCustomTooltipExample from './__tests__/lume-line-chart-multiple-datasets-with-custom-tooltip-example.vue';
import LumeLineChartMultipleDatasetsWithEmptyLabelsExample from './__tests__/lume-line-chart-multiple-datasets-with-empty-labels-example.vue';
import { moveMouseToElementCenter, test } from '@test/playwright';

test.describe('LumeLineChart', () => {
    test('basic', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeLineChartBasicExample />);

        await test.expect(component.locator('[data-j-line][d^="M"]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('multiple datasets', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeLineChartMultipleDatasetsExample />);

        await test.expect(component.locator('[data-j-line][d^="M"]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('multiple datasets with empty labels', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeLineChartMultipleDatasetsWithEmptyLabelsExample />);

        await test.expect(component.locator('[data-j-line][d^="M"]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('empty', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeLineChartEmptyExample />);

        await test.expect(component.locator('[data-j-chart-container]')).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('hover tooltip', async ({ mount, page, lumeTestUtility }) => {
        const component = await mount(<LumeLineChartMultipleDatasetsExample />);

        const overlay = component.locator('[data-j-lume-overlay-group]').nth(3);
        await test.expect(overlay).toBeVisible();
        await moveMouseToElementCenter(page, overlay);
        await test.expect(page.locator('[data-j-tooltip]')).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('custom tooltip keyboard focus', async ({ mount, page, lumeTestUtility }) => {
        const component = await mount(<LumeLineChartMultipleDatasetsWithCustomTooltipExample />);

        const overlay = component.locator('[data-j-lume-overlay-group]').nth(2);
        await test.expect(overlay).toBeVisible();
        await moveMouseToElementCenter(page, overlay);

        const toggleButton = page.getByRole('button', { name: /show additional information/i });
        await test.expect(toggleButton).toBeVisible();
        await toggleButton.focus();
        await page.keyboard.press('Enter');
        await test.expect(page.getByText(/total number of pets/i)).toBeVisible();
        await lumeTestUtility.expectToPass();
    });
});
