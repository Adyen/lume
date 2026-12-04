import { describe, expect, test, vi } from 'vitest';
import { waitFor } from '@testing-library/vue';
import BarChart from './lume-bar-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { generateData, labels, data as singleSetData, xScale, yScale } from '@test/unit/mock-data';

const numberOfSets = 2;
const numberOfBars = singleSetData[0].values.length;
const multiSetData = generateData(numberOfSets, singleSetData[0].values.length);

describe('lume-bar-chart.vue', () => {
    test('should display single bar chart', async () => {
        const { container } = renderChart(BarChart, {
            props: {
                data: singleSetData,
                labels,
                xScale,
                yScale,
            },
        });

        await waitFor(() => {
            const el = container.querySelector('[data-j-single-bar-chart]');
            expect(el).not.toBeNull();
            expect(el.querySelectorAll('[data-j-lume-bar]')).toHaveLength(numberOfBars);
        });
    });

    test('should display grouped bar chart', async () => {
        const { container } = renderChart(BarChart, {
            props: {
                data: multiSetData,
                type: 'grouped',
                labels,
                xScale,
                yScale,
            },
        });

        await waitFor(() => {
            const el = container.querySelector('[data-j-grouped-bar-chart]');
            expect(el).not.toBeNull();
            expect(el.querySelectorAll('[data-j-lume-bar]')).toHaveLength(numberOfSets * numberOfBars);
        });
    });

    test('should display stacked bar chart', async () => {
        const { container } = renderChart(BarChart, {
            props: {
                data: multiSetData,
                type: 'stacked',
                labels,
                xScale,
                yScale,
            },
        });

        await waitFor(() => {
            const el = container.querySelector('[data-j-stacked-bar-chart]');
            expect(el).not.toBeNull();
            expect(el.querySelectorAll('[data-j-lume-bar]')).toHaveLength(numberOfSets * numberOfBars);
        });
    });

    test('forwards custom slots to rendered bar chart', async () => {
        const { container } = renderChart(BarChart, {
            props: { data: multiSetData, type: 'stacked', labels, xScale, yScale },
            slots: { legend: '<div data-test-legend>Bar legend</div>' },
        });

        await waitFor(() => {
            expect(container.querySelector('[data-test-legend]')).not.toBeNull();
        });
    });

    test.skip('should throw an error when type is not applied for multiset', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(vi.fn);
        try {
            expect(() =>
                renderChart(BarChart, {
                    props: {
                        data: multiSetData,
                        labels,
                        xScale,
                        yScale,
                    },
                })
            ).toThrowError("Bar chart needs a type when there's multiple datasets.");
            expect(spy).toHaveBeenCalled();
        } finally {
            spy.mockRestore();
        }
    });
});
