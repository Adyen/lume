import { describe, expect, test } from 'vitest';
import StackedBarChart from './lume-stacked-bar-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, generateData, generateLinearScale, labels, xScale } from '@test/unit/mock-data';

import type { Orientation } from '@/types/utils';

const orientation: Orientation = 'horizontal';
const numberOfBars = data[0].values.length;

describe('LumeStackedBarChart', () => {
    test('should render bars when mounted with default vertical orientation', () => {
        const { container } = renderChart(StackedBarChart, {
            props: { data, labels },
        });

        const el = container.querySelector('[data-j-stacked-bar-chart]');
        expect(el).not.toBeNull();
        expect(el.querySelector('[data-j-bars-group]')).not.toBeNull();

        const bars = el.querySelectorAll('[data-j-lume-bar]');
        expect(bars).toHaveLength(numberOfBars);
        expect(bars[0].classList.contains('lume-bar--transition-height')).toBe(true);
    });

    test('should render horizontal bars when orientation is horizontal', () => {
        const { container } = renderChart(StackedBarChart, {
            props: { data, labels, orientation },
        });

        const bars = container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]');
        expect(bars).toHaveLength(numberOfBars);
        expect(bars[0].classList.contains('lume-bar--transition-width')).toBe(true);
    });

    test('should render stacked bars when mounted with two datasets', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length);
        const manipulatedDataLinearScale = generateLinearScale(manipulatedData);
        const { container } = renderChart(StackedBarChart, {
            props: {
                data: manipulatedData,
                labels,
                yScale: manipulatedDataLinearScale,
            },
        });

        expect(container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]')).toHaveLength(
            numberOfSets * numberOfBars
        );
    });

    test('should render horizontal stacked bars when mounted with two datasets', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length);
        const manipulatedDataLinearScale = generateLinearScale(manipulatedData);
        // Note that we need to flip the scales so as to feed band and linear scales correctly
        const { container } = renderChart(StackedBarChart, {
            props: {
                data: manipulatedData,
                labels,
                yScale: xScale,
                xScale: manipulatedDataLinearScale,
                orientation,
            },
        });

        expect(container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]')).toHaveLength(
            numberOfSets * numberOfBars
        );
    });

    test('should render stacked bars when two datasets contain negative values', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length, 1000, false, true);
        const manipulatedDataLinearScale = generateLinearScale(manipulatedData);
        const { container } = renderChart(StackedBarChart, {
            props: {
                data: manipulatedData,
                labels,
                yScale: manipulatedDataLinearScale,
            },
        });

        expect(container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]')).toHaveLength(
            numberOfSets * numberOfBars
        );
    });

    test('should render horizontal stacked bars when two datasets contain negative values', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length, 1000, false, true);
        const manipulatedDataLinearScale = generateLinearScale(manipulatedData);
        // Note that we need to flip the scales so as to feed band and linear scales correctly
        const { container } = renderChart(StackedBarChart, {
            props: {
                data: manipulatedData,
                labels,
                yScale: xScale,
                xScale: manipulatedDataLinearScale,
                orientation,
            },
        });

        expect(container.querySelectorAll('[data-j-bars-group] [data-j-lume-bar]')).toHaveLength(
            numberOfSets * numberOfBars
        );
    });

    test('should update rendered bars when dataset prop changes', async () => {
        const { container, updateProps } = renderChart(StackedBarChart, {
            props: { data: [], labels },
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
                { values: [-15, 25, 10], label: 'Set 2', color: '02' },
                { values: [5, -5, -20], label: 'Set 3', color: '03' },
            ];
            const { container, updateProps } = renderChart(StackedBarChart, {
                props: {
                    data: mixedData,
                    labels: ['A', 'B', 'C'],
                    orientation: testOrientation,
                    hoveredIndex: -1,
                },
            });

            await updateProps({ hoveredIndex: 1 });

            const bars = Array.from(container.querySelectorAll('[data-j-lume-bar]'));
            expect(bars).toHaveLength(9);
            expect(bars.some(b => b.classList.contains('lume-bar--negative'))).toBe(true);
            expect(bars.some(b => b.className.baseVal.includes('faded'))).toBe(true);
        }
    );

    test('should render a stacked bar chart when labels are empty', () => {
        const { container } = renderChart(StackedBarChart, {
            props: { data, labels: [] },
        });

        expect(container.querySelector('[data-j-stacked-bar-chart]')).not.toBeNull();
    });
});
