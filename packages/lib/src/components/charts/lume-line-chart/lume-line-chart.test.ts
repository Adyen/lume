import { describe, expect, test } from 'vitest';
import LumeLineChart from '@/components/charts/lume-line-chart/lume-line-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, generateData, generateLinearScale, labels, xScale, yScale } from '@test/unit/mock-data';

const numberOfLines = data[0].values.length;

describe('LumeLineChart', () => {
    test('should render lines when mounted with one dataset', () => {
        const { container } = renderChart(LumeLineChart, {
            props: { data, labels, xScale, yScale },
        });

        const el = container.querySelector('[data-j-lume-line-chart]');
        expect(el).not.toBeNull();
        expect(el.querySelector('[data-j-lume-line-group]')).not.toBeNull();
        expect(el.querySelectorAll('[data-j-line]')).toHaveLength(numberOfLines);
    });

    test('should render lines when mounted with two datasets', () => {
        const numberOfSets = 2;
        const manipulatedData = generateData(numberOfSets, data[0].values.length);
        const linearScale = generateLinearScale(manipulatedData);
        const { container } = renderChart(LumeLineChart, {
            props: {
                data: manipulatedData,
                labels,
                xScale,
                yScale: linearScale,
            },
        });

        expect(container.querySelectorAll('[data-j-line]')).toHaveLength(numberOfSets * numberOfLines);
    });

    test('should update rendered lines when dataset prop changes', async () => {
        const { container, updateProps } = renderChart(LumeLineChart, {
            props: { data: [], labels, xScale, yScale },
        });

        await updateProps({ data: generateData(3, 7) });
        expect(container.querySelectorAll('[data-j-line]')).toHaveLength(3 * 7);

        await updateProps({ data: generateData(1, 0) });
        expect(container.querySelectorAll('[data-j-line]')).toHaveLength(0);

        await updateProps({ data: generateData(4, 5) });
        expect(container.querySelectorAll('[data-j-line]')).toHaveLength(4 * 5);
    });

    test('should forward custom slots when provided', () => {
        const { container } = renderChart(LumeLineChart, {
            props: { data, labels, xScale, yScale },
            slots: { legend: '<div data-test-legend>Line legend</div>' },
        });

        expect(container.querySelector('[data-test-legend]')).not.toBeNull();
    });
});
