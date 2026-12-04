import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { nextTick, reactive } from 'vue';
import { fireEvent } from '@testing-library/vue';

import LumeAlluvialGroup from './lume-alluvial-group.vue';

import { options as defaultOptions } from '@/components/charts/lume-alluvial-diagram/defaults';
import { renderChart } from '@test/unit/render-chart';
import { alluvialData } from '@test/unit/alluvial-mock-data';
import { NODE_LABEL_PADDING } from './constants';

const CONTAINER_SIZE = { width: 1000, height: 480 };
const NODE_HEADERS = ['first', 'second', 'third', 'fourth'];

const FIRST_COLUMN_NODE_ID = 'sourceA';
const MIDDLE_COLUMN_NODE_ID = 'flowA';
const LAST_COLUMN_NODE_ID = 'resultA';

const LEFT_LABEL_CLASS = 'lume-alluvial-group__node-text--left';
const LEFT_HEADER_CLASS = 'lume-alluvial-group__node-header--left';
const RIGHT_HEADER_CLASS = 'lume-alluvial-group__node-header--right';

const PARENT_NODE_ID = 'flowB';
const SUB_NODE_IDS = ['subA', 'subB', 'subC'];
const SUB_NODE_TARGET_ID = 'resultB';
const NEXT_COLUMN_NODE_ID = 'stepA';

const FADED_NODE_CLASS = 'lume-alluvial-group__node--faded';
const FOCUSED_NODE_CLASS = 'lume-alluvial-group__node--focused';

function withSubNodeOffsets(offsets: Array<number | false>) {
    return [
        {
            ...alluvialData[0],
            values: alluvialData[0].values.map(value => {
                const subNodeIndex = SUB_NODE_IDS.indexOf(value.value);

                if (subNodeIndex === -1) {
                    return value;
                }

                return { ...value, offset: offsets[subNodeIndex] };
            }),
        },
    ];
}

async function mountGroup(data = alluvialData, options = {}) {
    const containerSize = reactive({ width: 0, height: 0 });

    const result = renderChart(LumeAlluvialGroup, {
        svg: true,
        provide: { chartID: 'test-chart' },
        props: {
            data,
            options: { ...defaultOptions, nodeHeaders: NODE_HEADERS, ...options },
            containerSize,
        },
    });

    Object.assign(containerSize, CONTAINER_SIZE); // Trigger the graph computation
    await nextTick();

    return result.container;
}

function getNodeBlocks(container: Element) {
    return Array.from(container.querySelectorAll('rect.lume-alluvial-group__node-block'));
}

function getNodeGeometry(container: Element) {
    const nodeTexts = Array.from(container.querySelectorAll('.lume-alluvial-group__node-text'));

    return getNodeBlocks(container).reduce((acc, block, index) => {
        acc[nodeTexts[index].getAttribute('data-id')] = {
            x: Number(block.getAttribute('x')),
            y: Number(block.getAttribute('y')),
            width: Number(block.getAttribute('width')),
            height: Number(block.getAttribute('height')),
        };

        return acc;
    }, {});
}

function getLinkPath(container: Element, id: string) {
    return container.querySelector(`[data-j-alluvial-path][data-id="${id}"]`);
}

function getLinkWidth(container: Element, id: string) {
    return Number(getLinkPath(container, id).getAttribute('stroke-width'));
}

async function expandParentNode(container: Element) {
    await fireEvent.click(container.querySelector(`[data-id="${PARENT_NODE_ID}"]`));
}

function getNodeBlock(container: Element, id: string) {
    const index = Array.from(container.querySelectorAll('.lume-alluvial-group__node-text')).findIndex(
        text => text.getAttribute('data-id') === id
    );

    return getNodeBlocks(container)[index];
}

function getColumnPositions(container: Element) {
    const positions = Object.values(getNodeGeometry(container)).map(({ x }: { x: number }) => x);

    return [...new Set(positions)].sort((a, b) => a - b);
}

function getNodeLabel(container: Element, id: string) {
    return container.querySelector(`.lume-alluvial-group__node-text[data-id="${id}"]`);
}

function getNodeClasses(container: Element, id: string) {
    return getNodeLabel(container, id).parentElement.parentElement.getAttribute('class');
}

function getNodeHeader(container: Element, index: number) {
    const header = container.querySelectorAll('text.lume-alluvial-group__node-header')[index];
    const [, x] = header.parentElement.getAttribute('transform').match(/translate\((-?[\d.]+)/);

    return { x: Number(x), classes: Array.from(header.classList) };
}

function getNodeLabelX(container: Element, id: string) {
    const [, x] = getNodeLabel(container, id)
        .getAttribute('transform')
        .match(/translate\((-?[\d.]+)/);

    return Number(x);
}

function expectLabelBeforeNode(container: Element, id: string, geometry) {
    expect(getNodeLabelX(container, id)).toBe(geometry[id].x - NODE_LABEL_PADDING);
    expect(Array.from(getNodeLabel(container, id).classList)).toContain(LEFT_LABEL_CLASS);
}

function expectLabelAfterNode(container: Element, id: string, geometry) {
    expect(getNodeLabelX(container, id)).toBe(geometry[id].x + geometry[id].width + NODE_LABEL_PADDING);
    expect(Array.from(getNodeLabel(container, id).classList)).not.toContain(LEFT_LABEL_CLASS);
}

describe('lume-alluvial-group.vue', () => {
    let labelWidth = 0;

    // jsdom doesn't implement SVG measurement, used for the diagram's label margins
    beforeAll(() => {
        Object.assign(Element.prototype, {
            getBBox: () => ({ x: 0, y: 0, width: labelWidth, height: 0 }),
        });
    });

    afterAll(() => {
        Reflect.deleteProperty(Element.prototype, 'getBBox');
    });

    test('mounts component', async () => {
        const container = await mountGroup();

        expect(container.querySelector('[data-j-alluvial-group]')).not.toBeNull();
        expect(getNodeBlocks(container).length).toBeGreaterThan(0);
    });

    describe('expandable nodes', () => {
        test('should render sub-nodes only while their parent node is expanded', async () => {
            const container = await mountGroup();
            const nodeCount = alluvialData[0].values.length;

            expect(getNodeBlocks(container)).toHaveLength(nodeCount - SUB_NODE_IDS.length);
            SUB_NODE_IDS.forEach(id => expect(getNodeGeometry(container)[id]).toBeUndefined());

            await expandParentNode(container);

            expect(getNodeBlocks(container)).toHaveLength(nodeCount);
            SUB_NODE_IDS.forEach(id => expect(getNodeGeometry(container)[id]).toBeDefined());

            await expandParentNode(container);

            expect(getNodeBlocks(container)).toHaveLength(nodeCount - SUB_NODE_IDS.length);
        });

        test('should toggle sub-nodes with the keyboard and mark the parent node as expandable', async () => {
            const container = await mountGroup();
            const nodeCount = alluvialData[0].values.length;
            const parentNode = container.querySelector(`[data-id="${PARENT_NODE_ID}"]`);

            expect(container.querySelectorAll('.lume-alluvial-group__node--expandable')).toHaveLength(1);
            expect(container.querySelectorAll('[data-j-alluvial-node-outline]')).toHaveLength(1);
            expect(parentNode.parentElement.getAttribute('tabindex')).toBe('0');

            await fireEvent.keyDown(parentNode, { key: 'Enter' });

            expect(getNodeBlocks(container)).toHaveLength(nodeCount);

            await fireEvent.keyDown(parentNode, { key: ' ' });

            expect(getNodeBlocks(container)).toHaveLength(nodeCount - SUB_NODE_IDS.length);
        });

        test("should only toggle sub-nodes from the node block with a 'block' expansion trigger", async () => {
            const container = await mountGroup(alluvialData, {
                nodeExpansionTrigger: 'block',
            });
            const nodeCount = alluvialData[0].values.length;
            const collapsedNodeCount = nodeCount - SUB_NODE_IDS.length;

            expect(getNodeClasses(container, PARENT_NODE_ID)).toContain('lume-alluvial-group__node--expandable-block');

            await fireEvent.click(container.querySelector(`[data-id="${PARENT_NODE_ID}"]`)); // Node label

            expect(getNodeBlocks(container)).toHaveLength(collapsedNodeCount);

            await fireEvent.click(getNodeBlock(container, PARENT_NODE_ID));

            expect(getNodeBlocks(container)).toHaveLength(nodeCount);

            await fireEvent.click(getNodeBlock(container, PARENT_NODE_ID));

            expect(getNodeBlocks(container)).toHaveLength(collapsedNodeCount);

            await fireEvent.keyDown(container.querySelector(`[data-id="${PARENT_NODE_ID}"]`), { key: 'Enter' });

            expect(getNodeBlocks(container)).toHaveLength(nodeCount);
        });

        test('should highlight an expandable node while it is focused', async () => {
            const container = await mountGroup();
            const expandableNode = container.querySelector('[tabindex="0"]');
            const isParentNodeHighlighted = () =>
                getNodeClasses(container, PARENT_NODE_ID).includes(FOCUSED_NODE_CLASS) &&
                getNodeClasses(container, NEXT_COLUMN_NODE_ID).includes(FADED_NODE_CLASS);

            await fireEvent.focus(expandableNode);

            expect(isParentNodeHighlighted()).toBe(true);

            await fireEvent.blur(expandableNode);

            expect(isParentNodeHighlighted()).toBe(false);
        });

        test('should keep an expandable node highlighted while either the pointer or the focus is on it', async () => {
            const container = await mountGroup();
            const expandableNode = container.querySelector('[tabindex="0"]');
            const isParentNodeHighlighted = () =>
                getNodeClasses(container, PARENT_NODE_ID).includes(FOCUSED_NODE_CLASS);

            await fireEvent.focus(expandableNode);
            await fireEvent.mouseOver(expandableNode);
            await fireEvent.mouseOut(expandableNode);

            expect(isParentNodeHighlighted()).toBe(true);

            await fireEvent.mouseOver(expandableNode);
            await fireEvent.blur(expandableNode);

            expect(isParentNodeHighlighted()).toBe(true);

            await fireEvent.mouseOut(expandableNode);

            expect(isParentNodeHighlighted()).toBe(false);
        });

        test('should center sub-nodes in the gap between their parent and the following column', async () => {
            const container = await mountGroup();

            await expandParentNode(container);

            const geometry = getNodeGeometry(container);
            const parent = geometry[PARENT_NODE_ID];
            const gapStart = parent.x + parent.width;
            const gapEnd = geometry[NEXT_COLUMN_NODE_ID].x;
            const expectedX = gapStart + (gapEnd - gapStart - parent.width) / 2;

            expect(expectedX).toBeGreaterThan(gapStart);
            SUB_NODE_IDS.forEach(id => expect(geometry[id].x).toBe(expectedX));
        });

        test('should stack sub-nodes proportionally to their parent node', async () => {
            const container = await mountGroup(withSubNodeOffsets([false, false, false]));

            await expandParentNode(container);

            const geometry = getNodeGeometry(container);
            const parent = geometry[PARENT_NODE_ID];
            const subNodes = SUB_NODE_IDS.map(id => geometry[id]);
            const totalHeight = subNodes.reduce((acc, { height }) => acc + height, 0);

            expect(totalHeight).toBeCloseTo(parent.height);
            subNodes.slice(1).forEach((subNode, index) => {
                const previousSubNode = subNodes[index];
                expect(subNode.y - (previousSubNode.y + previousSubNode.height)).toBe(defaultOptions.nodePadding);
            });
        });

        test('should stack sub-nodes with their configured offsets', async () => {
            const offsets = [-40, 4, 24];
            const container = await mountGroup(withSubNodeOffsets(offsets));

            await expandParentNode(container);

            const geometry = getNodeGeometry(container);
            const parent = geometry[PARENT_NODE_ID];
            const [first, second, third] = SUB_NODE_IDS.map(id => geometry[id]);

            expect(first.y).toBe(parent.y + offsets[0]);
            expect(second.y).toBe(first.y + first.height + offsets[1]);
            expect(third.y).toBe(second.y + second.height + offsets[2]);
        });

        test('should not add a node column for the sub-nodes', async () => {
            const container = await mountGroup();

            await expandParentNode(container);

            expect(container.querySelectorAll('text.lume-alluvial-group__node-header')).toHaveLength(
                NODE_HEADERS.length
            );
        });

        test('should replace the aggregated parent link with the sub-node links', async () => {
            const container = await mountGroup();
            const aggregatedLinkId = `${PARENT_NODE_ID}:${SUB_NODE_TARGET_ID}`;

            expect(getLinkPath(container, aggregatedLinkId)).not.toBeNull();

            const aggregatedLinkWidth = getLinkWidth(container, aggregatedLinkId);

            await expandParentNode(container);

            expect(getLinkPath(container, aggregatedLinkId)).toBeNull();

            const subNodeLinkWidth = SUB_NODE_IDS.reduce(
                (acc, id) => acc + getLinkWidth(container, `${id}:${SUB_NODE_TARGET_ID}`),
                0
            );

            expect(subNodeLinkWidth).toBeCloseTo(aggregatedLinkWidth);
            SUB_NODE_IDS.forEach(id => expect(getLinkPath(container, `${PARENT_NODE_ID}:${id}`)).not.toBeNull());
        });
    });

    describe('node label alignment', () => {
        const LABEL_WIDTH = 40;

        beforeEach(() => {
            labelWidth = LABEL_WIDTH;
        });

        afterEach(() => {
            labelWidth = 0;
        });

        test('should render the first column labels before and the last column ones after their node by default', async () => {
            const container = await mountGroup();
            const geometry = getNodeGeometry(container);

            expectLabelBeforeNode(container, FIRST_COLUMN_NODE_ID, geometry);
            expectLabelAfterNode(container, LAST_COLUMN_NODE_ID, geometry);
        });

        test('should render the first column labels after their node when aligned right', async () => {
            const container = await mountGroup(alluvialData, {
                alignFirstNodeLabels: 'right',
            });
            const geometry = getNodeGeometry(container);

            expectLabelAfterNode(container, FIRST_COLUMN_NODE_ID, geometry);
            expectLabelAfterNode(container, LAST_COLUMN_NODE_ID, geometry);
        });

        test('should render the last column labels before their node when aligned left', async () => {
            const container = await mountGroup(alluvialData, {
                alignLastNodeLabels: 'left',
            });
            const geometry = getNodeGeometry(container);

            expectLabelBeforeNode(container, FIRST_COLUMN_NODE_ID, geometry);
            expectLabelBeforeNode(container, LAST_COLUMN_NODE_ID, geometry);
        });

        test('should keep the middle column labels after their node', async () => {
            const container = await mountGroup(alluvialData, {
                alignFirstNodeLabels: 'right',
                alignLastNodeLabels: 'left',
            });

            expectLabelAfterNode(container, MIDDLE_COLUMN_NODE_ID, getNodeGeometry(container));
        });

        test('should only reserve horizontal space for the labels rendered outside the columns', async () => {
            const defaultColumns = getColumnPositions(await mountGroup());
            const innerColumns = getColumnPositions(
                await mountGroup(alluvialData, {
                    alignFirstNodeLabels: 'right',
                    alignLastNodeLabels: 'left',
                })
            );
            const lastColumnEnd = (positions: Array<number>) =>
                positions[positions.length - 1] + defaultOptions.nodeWidth;

            expect(defaultColumns[0]).toBe(LABEL_WIDTH);
            expect(lastColumnEnd(defaultColumns)).toBe(CONTAINER_SIZE.width - LABEL_WIDTH);

            expect(innerColumns[0]).toBe(0);
            expect(lastColumnEnd(innerColumns)).toBe(CONTAINER_SIZE.width);
        });

        test('should center the node headers on their column by default', async () => {
            const container = await mountGroup();
            const columns = getColumnPositions(container);
            const center = (x: number) => x + defaultOptions.nodeWidth / 2;

            expect(getNodeHeader(container, 0)).toEqual({
                x: center(columns[0]),
                classes: expect.not.arrayContaining([LEFT_HEADER_CLASS, RIGHT_HEADER_CLASS]),
            });
            expect(getNodeHeader(container, NODE_HEADERS.length - 1).x).toBe(center(columns[columns.length - 1]));
        });

        test('should align the node headers to the outer edge of the columns rendering their labels inwards', async () => {
            const container = await mountGroup(alluvialData, {
                alignFirstNodeLabels: 'right',
                alignLastNodeLabels: 'left',
            });
            const columns = getColumnPositions(container);
            const firstHeader = getNodeHeader(container, 0);
            const lastHeader = getNodeHeader(container, NODE_HEADERS.length - 1);

            expect(firstHeader.x).toBe(columns[0]);
            expect(firstHeader.classes).toContain(LEFT_HEADER_CLASS);

            expect(lastHeader.x).toBe(columns[columns.length - 1] + defaultOptions.nodeWidth);
            expect(lastHeader.classes).toContain(RIGHT_HEADER_CLASS);
        });
    });

    describe('hover highlighting and node labels', () => {
        test('highlights full path when hovering nodes and links, then resets on mouseout', async () => {
            const container = await mountGroup(alluvialData, {
                highlightedElements: 'full',
                withTransition: false,
            });

            const link = container.querySelector('[data-j-alluvial-path]');
            await fireEvent.mouseOver(link);
            await nextTick();

            expect(container.querySelectorAll('.lume-alluvial-group__link--faded').length).toBeGreaterThan(0);

            await fireEvent.mouseLeave(container.querySelector('.lume-alluvial-link-group'));
            await nextTick();

            expect(container.querySelectorAll('.lume-alluvial-group__link--faded')).toHaveLength(0);

            const node = container.querySelector(`[data-id="${MIDDLE_COLUMN_NODE_ID}"]`);
            await fireEvent.mouseOver(node);
            await nextTick();

            expect(getNodeClasses(container, MIDDLE_COLUMN_NODE_ID)).not.toContain(FADED_NODE_CLASS);

            await fireEvent.mouseOut(node);
            await nextTick();
        });

        test('highlights closest elements when hovering a link', async () => {
            const container = await mountGroup(alluvialData, {
                highlightedElements: 'closest',
                withTransition: false,
            });

            const link = container.querySelector('[data-j-alluvial-path]');
            await fireEvent.mouseOver(link);
            await nextTick();

            expect(container.querySelectorAll('.lume-alluvial-group__link--faded').length).toBeGreaterThan(0);

            await fireEvent.mouseOut(link);
            await nextTick();
        });

        test('supports custom highlightedElements callback', async () => {
            const container = await mountGroup(alluvialData, {
                highlightedElements: () => ({ nodes: { [FIRST_COLUMN_NODE_ID]: 10 }, links: [] }),
                withTransition: false,
            });

            const node = container.querySelector(`[data-id="${FIRST_COLUMN_NODE_ID}"]`);
            await fireEvent.mouseOver(node);
            await nextTick();

            expect(getNodeClasses(container, FIRST_COLUMN_NODE_ID)).not.toContain(FADED_NODE_CLASS);
            expect(getNodeClasses(container, LAST_COLUMN_NODE_ID)).toContain(FADED_NODE_CLASS);

            await fireEvent.mouseOut(node);
            await nextTick();
        });

        test('renders foreignObject node labels when nodeLabelMaxWidth is set', async () => {
            const originalRect = Element.prototype.getBoundingClientRect;
            let callCount = 0;
            Element.prototype.getBoundingClientRect = () => {
                callCount += 1;
                const width = callCount % 2 === 0 ? 120 : 30;
                return {
                    width,
                    height: 16,
                    top: 0,
                    left: 0,
                    bottom: 16,
                    right: width,
                    x: 0,
                    y: 0,
                    toJSON: () => ({}),
                } as DOMRect;
            };

            try {
                const container = await mountGroup(alluvialData, {
                    nodeLabelMaxWidth: 80,
                    nodeLabelPosition: 'bottom',
                    nodeLabelAlign: { first: 'left', last: 'right' },
                });

                await nextTick();
                await nextTick();

                const foreignObjects = container.querySelectorAll('foreignObject');
                expect(foreignObjects.length).toBeGreaterThan(0);

                const leftContainer = await mountGroup(alluvialData, {
                    nodeLabelMaxWidth: 80,
                    nodeLabelPosition: 'left',
                    showNodeValues: true,
                });
                await nextTick();
                await nextTick();
                expect(leftContainer.querySelectorAll('foreignObject').length).toBeGreaterThan(0);
            } finally {
                Element.prototype.getBoundingClientRect = originalRect;
            }
        });

        test('supports hoveredElementId prop, gradient links, click events, and deriveColorFromIncomingLinks', async () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(vi.fn);
            try {
                const containerSize = reactive({ width: 0, height: 0 });
                const derivedData = [
                    {
                        ...alluvialData[0],
                        values: alluvialData[0].values.map(node =>
                            node.value === LAST_COLUMN_NODE_ID
                                ? { ...node, color: undefined, deriveColorFromIncomingLinks: true }
                                : node
                        ),
                    },
                ];

                const { container, emitted, updateProps } = renderChart(LumeAlluvialGroup, {
                    svg: true,
                    provide: { chartID: 'test-chart' },
                    props: {
                        data: derivedData,
                        options: { ...defaultOptions, gradient: true, withTransition: false },
                        containerSize,
                        hoveredElementId: FIRST_COLUMN_NODE_ID,
                    },
                });
                Object.assign(containerSize, CONTAINER_SIZE);
                await nextTick();
                await nextTick();

                expect(getNodeClasses(container, FIRST_COLUMN_NODE_ID)).not.toContain(FADED_NODE_CLASS);

                await updateProps({ hoveredElementId: 'nonexistent-id' });
                await nextTick();
                expect(warnSpy).toHaveBeenCalled();

                await updateProps({ hoveredElementId: null });
                await nextTick();

                const link = container.querySelector('[data-j-alluvial-path]');
                await fireEvent.click(link);
                expect(emitted()['link-click']).toHaveLength(1);

                const node = container.querySelector(`[data-id="${FIRST_COLUMN_NODE_ID}"]`);
                await fireEvent.click(node);
                expect(emitted()['node-click']).toHaveLength(1);
            } finally {
                warnSpy.mockRestore();
            }
        });
    });
});
