import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { nextTick } from 'vue';
import { fireEvent } from '@testing-library/vue';

import LumeAlluvialDiagram from './lume-alluvial-diagram.vue';

import { renderChart } from '@test/unit/render-chart';
import { alluvialData } from '@test/unit/alluvial-mock-data';
import { generateData } from '@test/unit/utils/data-generator';

import DATASETS from '@/docs/storybook-data/alluvial-data';

const [baseData] = generateData();

describe('LumeAlluvialDiagram', () => {
    let originalError = null;
    const stageWithData = values => {
        const data = [
            {
                ...baseData,
                values,
            },
        ];

        const { container } = renderChart(LumeAlluvialDiagram, { props: { data } });
        expect(container.querySelector('[data-j-alluvial-diagram]')).not.toBeNull();
    };

    beforeAll(() => {
        // Suppress error output to the console
        // eslint-disable-next-line no-console
        originalError = console.error;
        // eslint-disable-next-line no-console
        console.error = vi.fn();
    });

    afterAll(() => {
        // Restore default error output setting
        // eslint-disable-next-line no-console
        console.error = originalError;
    });

    test('should render an alluvial diagram when mounted with basic data', () => {
        const { container } = renderChart(LumeAlluvialDiagram, {
            props: { data: DATASETS.Basic.data },
        });

        expect(container.querySelector('[data-j-alluvial-diagram]')).not.toBeNull();
    });

    test('should render an alluvial diagram when mounted with random data', () => {
        const data = generateData();
        const { container } = renderChart(LumeAlluvialDiagram, { props: { data } });

        expect(container.querySelector('[data-j-alluvial-diagram]')).not.toBeNull();
    });

    test('should render gradient definitions when gradients are enabled', () => {
        const { container } = renderChart(LumeAlluvialDiagram, {
            props: {
                data: DATASETS.Basic.data,
                options: { gradient: true },
            },
        });

        expect(container.querySelector('defs')).not.toBeNull();
    });

    test('should render sub-nodes when node padding changes with incoming link colors', async () => {
        const { container, updateProps } = renderChart(LumeAlluvialDiagram, {
            props: {
                data: DATASETS.MultipleLevelsWithColorDerivationFromIncomingLinks.data,
                options: {
                    nodePadding: 100,
                },
            },
        });

        await updateProps({
            options: {
                nodePadding: 200,
            },
        });

        expect(container.querySelectorAll('[data-j-alluvial-sub-nodes]')).toHaveLength(2);
    });

    // should be tested in the scope of alluvial-graph
    test.skip('should report an error when the dataset contains circular links', async () => {
        const values = [
            {
                label: 'A',
                color: '01',
                value: 'A',
                targets: [{ node: 'B', value: 50 }],
            },
            {
                label: 'B',
                color: '02',
                value: 'B',
                targets: [{ node: 'A', value: 50 }],
            },
        ];

        const data = [{ values }];

        renderChart(LumeAlluvialDiagram, { props: { data } });

        await nextTick();

        // eslint-disable-next-line no-console
        expect(console.error).toHaveBeenCalled();
    });

    // should be tested in the scope of alluvial-graph
    test.skip('should report an error when the dataset is empty', async () => {
        const values = [];

        const data = [
            {
                ...baseData,
                values,
            },
        ];

        renderChart(LumeAlluvialDiagram, { props: { data } });

        await nextTick();

        // eslint-disable-next-line no-console
        expect(console.error).toHaveBeenCalled();
    });

    test('should render an alluvial diagram when the dataset contains a single node', () => {
        const values = [{ label: 'A', color: '01', value: 'A', targets: [] }];
        stageWithData(values);
    });

    test('should render an alluvial diagram when the dataset contains nodes without edges', () => {
        const values = [
            { label: 'A', color: '01', value: 'A', targets: [] },
            { label: 'B', color: '02', value: 'B', targets: [] },
        ];
        stageWithData(values);
    });

    // should be tested in the scope of alluvial-graph
    test.skip('should report an error when links target missing nodes', async () => {
        const values = [
            { label: 'A', color: '01', value: 'A', targets: [] },
            {
                label: 'B',
                color: '02',
                value: 'B',
                targets: [{ node: 'C', value: 50 }],
            },
        ];
        const data = [
            {
                ...baseData,
                values,
            },
        ];

        renderChart(LumeAlluvialDiagram, { props: { data } });

        await nextTick();

        // eslint-disable-next-line no-console
        expect(console.error).toHaveBeenCalled();
    });

    test('should toggle sub-nodes when an expandable node is clicked', async () => {
        const nodeCount = alluvialData[0].values.length;
        const subNodeCount = 3; // Sub-nodes of `flowB`
        const { container, updateProps } = renderChart(LumeAlluvialDiagram, {
            props: { data: alluvialData },
        });
        const getNodeBlocks = () => container.querySelectorAll('rect.lume-alluvial-group__node-block');

        await updateProps({ containerSize: { width: 720, height: 480 } }); // Trigger graph calculation

        expect(getNodeBlocks()).toHaveLength(nodeCount - subNodeCount);

        await fireEvent.click(container.querySelector('[data-id="flowB"]'));

        expect(getNodeBlocks()).toHaveLength(nodeCount);

        await fireEvent.click(container.querySelector('[data-id="flowB"]'));

        expect(getNodeBlocks()).toHaveLength(nodeCount - subNodeCount);
    });

    test('should position a node at its offset when an offset is provided', async () => {
        const data = [
            {
                values: [
                    {
                        label: 'Students',
                        color: 'skyblue',
                        value: 'students',
                        targets: [
                            { node: 'passed', value: 60 },
                            { node: 'retriedExam', value: 50 },
                        ],
                        offset: 40,
                    },
                    {
                        label: 'Retried exam',
                        color: 'skyblue',
                        value: 'retriedExam',
                        targets: [
                            { node: 'failed', value: 10, color: 'red' },
                            { node: 'passed', value: 40 },
                        ],
                    },
                    {
                        label: 'Passed',
                        color: 'skyblue',
                        value: 'passed',
                    },
                    {
                        label: 'Failed',
                        color: 'red',
                        value: 'failed',
                    },
                ],
            },
        ];

        const { container, updateProps } = renderChart(LumeAlluvialDiagram, { props: { data } });

        await updateProps({ containerSize: { width: 720, height: 480 } }); // Trigger graph calculation

        expect(container.querySelector('.lume-alluvial-group__node-block').getAttribute('y')).toBe('39');
    });

    test('should forward custom slots when provided', () => {
        const data = [
            {
                ...baseData,
                values: [{ label: 'A', color: '01', value: 'A', targets: [] }],
            },
        ];
        const { container } = renderChart(LumeAlluvialDiagram, {
            props: { data },
            slots: { legend: '<div data-test-legend>Alluvial legend</div>' },
        });

        expect(container.querySelector('[data-test-legend]')).not.toBeNull();
    });
});
