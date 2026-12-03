import { describe, expect, test } from 'vitest';
import GroupedBarChart from './lume-grouped-bar-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, generateData, generateLinearScale, labels, xScale, yScale } from '@test/unit/mock-data';

import type { Orientation } from '@/types/utils';

const orientation: Orientation = 'horizontal';
const numberOfBars = data[0].values.length;

describe('lume-grouped-bar-chart.vue', () => {
    test('mounts component with default vertical orientation', () => {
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

    test('mounts component and sets custom orientation', () => {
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

    test('mounts component with double dataset', () => {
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

    test('mounts component with double dataset and custom orientation', () => {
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

    test('mounts component with double dataset with negative values', () => {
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

    test('mounts component with double dataset and custom orientation with negative values', () => {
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

    test('updates rendered bars when dataset prop changes', async () => {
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
});
