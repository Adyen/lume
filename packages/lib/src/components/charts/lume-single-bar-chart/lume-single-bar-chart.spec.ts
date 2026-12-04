import { describe, expect, test } from 'vitest';
import SingleBarChart from './lume-single-bar-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, generateData, labels, xScale, yScale } from '@test/unit/mock-data';

const numberOfPositiveBars = 5;
const numberOfNegativeBars = 2;
const totalNumberOfBars = data[0].values.length;

describe('lume-single-bar-chart.vue', () => {
    test('mounts component and renders bars with default vertical orientation', () => {
        const { container } = renderChart(SingleBarChart, {
            props: { data, labels, xScale, yScale },
        });

        const el = container.querySelector('[data-j-single-bar-chart]');
        expect(el).not.toBeNull();

        const bars = Array.from(el.querySelectorAll('[data-j-lume-bar]'));
        expect(bars).toHaveLength(totalNumberOfBars);
        expect(bars[0].classList.contains('lume-bar--transition-height')).toBe(true);
    });

    test('should display single bar chart with positive, negative and null bars', () => {
        const { container } = renderChart(SingleBarChart, {
            props: { data, labels, xScale, yScale },
        });

        const bars = Array.from(container.querySelectorAll('[data-j-single-bar-chart] [data-j-lume-bar]'));
        const isNegative = (bar: Element) => bar.classList.contains('lume-bar--negative');

        expect(isNegative(bars[0])).toBe(false);
        expect(isNegative(bars[2])).toBe(false);
        expect(isNegative(bars[3])).toBe(false);
        expect(isNegative(bars[6])).toBe(false);
        expect(bars.filter(bar => !isNegative(bar))).toHaveLength(numberOfPositiveBars);

        expect(isNegative(bars[1])).toBe(true);
        expect(isNegative(bars[4])).toBe(true);
        expect(bars.filter(bar => isNegative(bar))).toHaveLength(numberOfNegativeBars);

        expect(isNegative(bars[5])).toBe(false);
    });

    test('should not display any bar with empty dataset', () => {
        const { container } = renderChart(SingleBarChart, {
            props: {
                data: [{ values: [] }],
                labels: [],
                xScale,
                yScale,
            },
        });

        expect(container.querySelectorAll('[data-j-single-bar-chart] [data-j-lume-bar]')).toHaveLength(0);
    });

    test('updates rendered bars when dataset prop changes', async () => {
        const { container, updateProps } = renderChart(SingleBarChart, {
            props: { data: [], labels, xScale, yScale },
        });

        await updateProps({ data: generateData(1, 7) });
        expect(container.querySelectorAll('[data-j-lume-bar]')).toHaveLength(labels.length);

        await updateProps({ data: generateData(1, 0) });
        expect(container.querySelectorAll('[data-j-lume-bar]')).toHaveLength(labels.length);

        await updateProps({ data: generateData(1, 5) });
        expect(container.querySelectorAll('[data-j-lume-bar]')).toHaveLength(labels.length);
    });

    test('forwards custom slots to lume-chart', () => {
        const { container } = renderChart(SingleBarChart, {
            props: { data, labels, xScale, yScale },
            slots: { legend: '<div data-test-legend>Single bar legend</div>' },
        });

        expect(container.querySelector('[data-test-legend]')).not.toBeNull();
    });
});
