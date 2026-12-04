import { nextTick } from 'vue';
import { describe, expect, test } from 'vitest';
import { fireEvent } from '@testing-library/vue';

import LumeSparkline from './lume-sparkline-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { useCustomBoundingRectClient, useCustomResizeObserver } from '@test/unit/reusable.test';
import { data, labels, xScale } from '@test/unit/mock-data';

import { options as defaultOptions } from './defaults';

describe('LumeSparklineChart', () => {
    useCustomResizeObserver();
    useCustomBoundingRectClient();

    test('should render the sparkline area with default classes when mounted with default options', async () => {
        // Note that we rely on the values coming back from the getBoundingRectClient() method, but we need to mock it
        // so that we get a non-zero value, passing consecutive steps. In jsdom the values coming back will always be zero
        const { container } = renderChart(LumeSparkline, {
            props: {
                data,
                labels,
                options: defaultOptions,
                xScale,
            },
        });

        // We need to trigger a resize for the computed properties to fall into shape
        const triggerElement = container.querySelector('[data-j-chart-container]');
        expect(triggerElement).not.toBeNull();
        await fireEvent(triggerElement, new Event('resize'));
        await nextTick();

        const areaPath = container.querySelector('[data-j-sparkline__area]');
        expect(areaPath).not.toBeNull();
        expect(areaPath.classList.contains('lume-fill--faded')).toBe(true);
        expect(areaPath.classList.contains('lume-fill--skyblue')).toBe(true);
        expect(areaPath.classList.contains('sparkline-chart__area--transition')).toBe(true);
    });

    test('should apply a custom area color when provided in the dataset', async () => {
        const areaColor = '02';
        const mutatedData = JSON.parse(JSON.stringify(data));
        mutatedData[0].areaColor = areaColor;

        const { container } = renderChart(LumeSparkline, {
            props: {
                data: mutatedData,
                labels,
                xScale,
                options: { ...defaultOptions, showArea: true },
            },
        });

        const triggerElement = container.querySelector('[data-j-chart-container]');
        await fireEvent(triggerElement, new Event('resize'));
        await nextTick();

        const areaPath = container.querySelector('[data-j-sparkline__area]');
        expect(areaPath).not.toBeNull();
        expect(areaPath.classList.contains(`lume-fill--${areaColor}`)).toBe(true);
    });

    test('should disable area transitions when withTransition is false', async () => {
        const { container } = renderChart(LumeSparkline, {
            props: {
                data,
                labels,
                options: { ...defaultOptions, withTransition: false },
                xScale,
            },
        });

        // We need to trigger a resize for the computed properties to fall into shape
        const triggerElement = container.querySelector('[data-j-chart-container]');
        expect(triggerElement).not.toBeNull();
        await fireEvent(triggerElement, new Event('resize'));
        await nextTick();

        const areaPath = container.querySelector('[data-j-sparkline__area]');
        expect(areaPath).not.toBeNull();
        expect(areaPath.classList.contains('sparkline-chart__area--transition')).toBe(false);
    });

    test('should hide the area and forward slots when data is empty and showArea is false', async () => {
        const { container } = renderChart(LumeSparkline, {
            props: {
                data: [],
                labels: [],
                options: { ...defaultOptions, showArea: false },
            },
            slots: { legend: '<div data-test-legend>Custom legend</div>' },
        });

        const triggerElement = container.querySelector('[data-j-chart-container]');
        await fireEvent(triggerElement, new Event('resize'));
        await nextTick();

        expect(container.querySelector('[data-j-sparkline__area]')).toBeNull();
        expect(container.querySelector('[data-test-legend]')).not.toBeNull();
    });

    test('should render the sparkline area with a default scale when xScale is omitted', async () => {
        const { container } = renderChart(LumeSparkline, {
            props: {
                data,
                labels,
                options: defaultOptions,
            },
        });

        const triggerElement = container.querySelector('[data-j-chart-container]');
        await fireEvent(triggerElement, new Event('resize'));
        await nextTick();

        expect(container.querySelector('[data-j-sparkline__area]')).not.toBeNull();
    });
});
