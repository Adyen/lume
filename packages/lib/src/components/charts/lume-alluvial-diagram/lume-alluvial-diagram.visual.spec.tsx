import LumeAlluvialDiagramBasicExample from './__tests__/lume-alluvial-diagram-basic-example.vue';
import LumeAlluvialDiagramColorDerivationExample from './__tests__/lume-alluvial-diagram-color-derivation-example.vue';
import LumeAlluvialDiagramCustomNodeSlotsExample from './__tests__/lume-alluvial-diagram-custom-node-slots-example.vue';
import LumeAlluvialDiagramEmptyExample from './__tests__/lume-alluvial-diagram-empty-example.vue';
import LumeAlluvialDiagramInnerAlignedNodeLabelsExample from './__tests__/lume-alluvial-diagram-inner-aligned-node-labels-example.vue';
import LumeAlluvialDiagramMultipleLevelsExample from './__tests__/lume-alluvial-diagram-multiple-levels-example.vue';
import LumeAlluvialDiagramNodeOffsetExample from './__tests__/lume-alluvial-diagram-node-offset-example.vue';
import { moveMouseToElementCenter, test } from '@test/playwright';

test.describe('LumeAlluvialDiagram', () => {
    test('basic', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeAlluvialDiagramBasicExample />);

        await test.expect(component.locator('[data-j-alluvial-group__node-block]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('multiple levels', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeAlluvialDiagramMultipleLevelsExample />);

        await test.expect(component.locator('[data-j-alluvial-group__node-block]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('color derivation', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeAlluvialDiagramColorDerivationExample />);

        await test.expect(component.locator('[data-j-alluvial-group__node-block]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('node offset', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeAlluvialDiagramNodeOffsetExample />);

        await test.expect(component.locator('[data-j-alluvial-group__node-block]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('inner aligned node labels', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeAlluvialDiagramInnerAlignedNodeLabelsExample />);

        await test.expect(component.locator('[data-j-alluvial-group__node-block]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('custom node slots', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeAlluvialDiagramCustomNodeSlotsExample />);

        await test.expect(component.locator('[data-j-alluvial-group__node-block]').first()).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('empty', async ({ mount, lumeTestUtility }) => {
        const component = await mount(<LumeAlluvialDiagramEmptyExample />);

        await test.expect(component.locator('[data-j-chart-container]')).toBeVisible();
        await lumeTestUtility.expectToPass();
    });

    test('hover node', async ({ mount, page, lumeTestUtility }) => {
        const component = await mount(<LumeAlluvialDiagramBasicExample />);

        const node = component.locator('[data-j-alluvial-group__node-block]').first();
        await test.expect(node).toBeVisible();
        await moveMouseToElementCenter(page, node);
        await test.expect(component.getByText('60', { exact: true })).toBeVisible();
        await lumeTestUtility.expectToPass();
    });
});
