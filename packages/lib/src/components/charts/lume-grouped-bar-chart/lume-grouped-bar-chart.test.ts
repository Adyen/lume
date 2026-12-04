import { scaleBand, scaleLinear } from 'd3';
import { describe, expect, test } from 'vitest';
import GroupedBarChart from './lume-grouped-bar-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, generateData, generateLinearScale, labels, xScale, yScale } from '@test/unit/mock-data';

import type { Orientation } from '@/types/utils';

const orientation: Orientation = 'horizontal';
const numberOfBars = data[0].values.length;

describe('LumeGroupedBarChart', () => {
    test('should render bars when mounted with default vertical orientation', () => {
        const { container } = renderChart(GroupedBarChart, {
            props: { data, labels, xScale, yScale },
        });

        const el = container.querySelector('[data-j-grouped-bar-chart]');
        expect(el).not.toBeNull();
        expect(el.querySelector('[data-j-bars-group]')).not.toBeNull();

        const bars = el.querySelectorAll('[data-j-lume-bar]');
        expect(bars).toHaveLength(numberOfBars);
        expect(bars[0].classList.contains('lume-bar--transition-height')).toBe(true);
    });

    test('should render horizontal bars when orientation is horizontal', () => {
        // Note that we need to flip the scales so as to feed band and linear scales correctly
        const { container } = renderChart(GroupedBarChart, {
            props: {
                data,
                labels,
                yScale: xScale,
                xScale: yScale,
                orientation,
            },
        });

        const bars = container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]');
        expect(bars).toHaveLength(numberOfBars);
        expect(bars[0].classList.contains('lume-bar--transition-width')).toBe(true);
    });

    test('should render grouped bars when mounted with two datasets', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length);
        const linearScale = generateLinearScale(manipulatedData);
        const { container } = renderChart(GroupedBarChart, {
            props: {
                data: manipulatedData,
                labels,
                xScale,
                yScale: linearScale,
            },
        });

        expect(container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]')).toHaveLength(
            numberOfSets * numberOfBars
        );
    });

    test('should render horizontal grouped bars when mounted with two datasets', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length);
        const linearScale = generateLinearScale(manipulatedData);
        // Note that we need to flip the scales so as to feed band and linear scales correctly
        const { container } = renderChart(GroupedBarChart, {
            props: {
                data: manipulatedData,
                labels,
                yScale: xScale,
                xScale: linearScale,
                orientation,
            },
        });

        expect(container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]')).toHaveLength(
            numberOfSets * numberOfBars
        );
    });

    test('should render grouped bars when two datasets contain negative values', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length, 1000, false, true);
        const linearScale = generateLinearScale(manipulatedData);
        const { container } = renderChart(GroupedBarChart, {
            props: {
                data: manipulatedData,
                labels,
                xScale,
                yScale: linearScale,
            },
        });

        expect(container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]')).toHaveLength(
            numberOfSets * numberOfBars
        );
    });

    test('should render horizontal grouped bars when two datasets contain negative values', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length, 1000, false, true);
        const linearScale = generateLinearScale(manipulatedData);
        // Note that we need to flip the scales so as to feed band and linear scales correctly
        const { container } = renderChart(GroupedBarChart, {
            props: {
                data: manipulatedData,
                labels,
                yScale: xScale,
                xScale: linearScale,
                orientation,
            },
        });

        expect(container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]')).toHaveLength(
            numberOfSets * numberOfBars
        );
    });

    test('should update rendered bars when dataset prop changes', async () => {
        const { container, updateProps } = renderChart(GroupedBarChart, {
            props: { data: [], labels, xScale, yScale },
        });

        await updateProps({ data: generateData(3, 7) });
        expect(container.querySelectorAll('[data-j-lume-bar]')).toHaveLength(3 * labels.length);

        await updateProps({ data: generateData(1, 0) });
        expect(container.querySelectorAll('[data-j-lume-bar]')).toHaveLength(labels.length);

        await updateProps({ data: generateData(4, 5) });
        expect(container.querySelectorAll('[data-j-lume-bar]')).toHaveLength(4 * labels.length);
    });

    test.each(['vertical', 'horizontal'] as Array<Orientation>)(
        'should render negative and faded bars when hovering mixed data in %s orientation',
        async testOrientation => {
            const mixedData = [
                { values: [-10, 20, -30], label: 'Set 1', color: '01' },
                { values: [15, -25, 10], label: 'Set 2', color: '02' },
            ];
            const bandScale = scaleBand<string | number>().domain(['A', 'B', 'C']).range([0, 300]);
            const linearScale = scaleLinear().domain([-30, 30]).range([200, 0]);
            const { container, updateProps } = renderChart(GroupedBarChart, {
                props: {
                    data: mixedData,
                    labels: ['A', 'B', 'C'],
                    xScale: testOrientation === 'horizontal' ? linearScale : bandScale,
                    yScale: testOrientation === 'horizontal' ? bandScale : linearScale,
                    orientation: testOrientation,
                    hoveredIndex: -1,
                    options: { withTooltip: false },
                },
            });

            await updateProps({ hoveredIndex: 1 });

            const bars = Array.from(container.querySelectorAll('[data-j-lume-bar]'));
            expect(bars).toHaveLength(6);
            expect(bars.some(b => b.classList.contains('lume-bar--negative'))).toBe(true);
            expect(bars.some(b => b.className.baseVal.includes('faded'))).toBe(true);
        }
    );

    test('should forward custom slots when provided', () => {
        const { container } = renderChart(GroupedBarChart, {
            props: { data, labels, xScale, yScale },
            slots: { legend: '<div data-test-legend>Grouped bar legend</div>' },
        });

        expect(container.querySelector('[data-test-legend]')).not.toBeNull();
    });
});
