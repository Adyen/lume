import { nextTick } from 'vue';
import { describe, expect, test } from 'vitest';
import { fireEvent } from '@testing-library/vue';

import LumeSparkline from './lume-sparkline-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { useCustomBoundingRectClient, useCustomResizeObserver } from '@test/unit/reusable.test';
import { data, labels, xScale } from '@test/unit/mock-data';

import { options as defaultOptions } from './defaults';

describe('lume-sparkline.vue', () => {
    useCustomResizeObserver();
    useCustomBoundingRectClient();

    test('mounts component and renders sparkline area with default classes', async () => {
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

    test('mounts component and sets custom area color', async () => {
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

    test('transition to be disabled when the withTransition option is set to false', async () => {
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

    test('handles empty data and showArea: false without rendering area', async () => {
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

    test('generates default linear xScale when xScale prop is omitted', async () => {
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
