import { describe, expect, test } from 'vitest';
import { defineComponent } from 'vue';
import { waitFor } from '@testing-library/vue';
import BarChart from './lume-bar-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { generateData, labels, data as singleSetData, xScale, yScale } from '@test/unit/mock-data';

const numberOfSets = 2;
const numberOfBars = singleSetData[0].values.length;
const multiSetData = generateData(numberOfSets, singleSetData[0].values.length);

describe('LumeBarChart', () => {
    test('should render a single bar chart when mounted with one dataset', async () => {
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

    test('should render a grouped bar chart when type is grouped', async () => {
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

    test('should render a stacked bar chart when type is stacked', async () => {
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

    test('should forward custom slots when provided', async () => {
        const { container } = renderChart(BarChart, {
            props: { data: multiSetData, type: 'stacked', labels, xScale, yScale },
            slots: { legend: '<div data-test-legend>Bar legend</div>' },
        });

        await waitFor(() => {
            expect(container.querySelector('[data-test-legend]')).not.toBeNull();
        });
    });

    test('should throw an error when type is omitted for multiple datasets', () => {
        let capturedError: Error | null = null;

        const ErrorBoundary = defineComponent({
            components: { BarChart },
            setup() {
                return { data: multiSetData, labels, xScale, yScale };
            },
            errorCaptured(err: Error) {
                capturedError = err;
                return false;
            },
            template: '<BarChart :data="data" :labels="labels" :x-scale="xScale" :y-scale="yScale" />',
        });

        const { container } = renderChart(ErrorBoundary);

        expect(capturedError?.message).toBe("Bar chart needs a type when there's multiple datasets.");
        expect(container.querySelector('[data-j-lume-bar]')).toBeNull();
    });
});
