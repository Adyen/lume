import { fireEvent } from '@testing-library/vue';
import { vi } from 'vitest';

import LumeChartContainer from './lume-chart-container.vue';

import { Warnings } from '@/utils/warnings';
import { renderChart } from '@test/unit/render-chart';
import { useCustomBoundingRectClient, useCustomResizeObserver } from '@test/unit/reusable.test';

const defaultMargins = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
};

describe('LumeChartContainer', () => {
    useCustomResizeObserver();
    useCustomBoundingRectClient();

    test('should render the container without interaction events when mounted', () => {
        const { container, emitted } = renderChart(LumeChartContainer, {
            props: { margins: defaultMargins },
        });

        expect(container.querySelector('[data-j-chart-container]')).not.toBeNull();
        expect(emitted().mouseleave).toBeFalsy();
        expect(emitted().resize).toBeFalsy();
    });

    test('should translate the chart group when custom margins are provided', () => {
        const margins = {
            top: 10,
            left: 14,
        };

        const { container } = renderChart(LumeChartContainer, {
            props: { margins },
        });

        const el = container.querySelector('[data-j-chart-container__group]');
        expect(el.getAttribute('transform')).toEqual(`translate(${margins.left}, ${margins.top})`);
    });

    describe('Accessibility semantics', () => {
        test('should omit SVG title and log a dev warning when no title is provided', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

            const { container, getByRole } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            const figure = getByRole('figure');

            expect(figure.tagName).toBe('FIGURE');
            expect(figure.hasAttribute('aria-labelledby')).toBe(false);
            expect(container.querySelector('svg > title')).toBeNull();
            expect(figure.hasAttribute('aria-describedby')).toBe(false);
            expect(container.querySelector('svg > desc')).toBeNull();
            expect(warnSpy).toHaveBeenCalledWith(`[lume] Warning: ${Warnings.MissingChartTitle}`);

            warnSpy.mockRestore();
        });

        test('should link caller-provided chartTitle and chartDescription without warning', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

            const { container, getByRole } = renderChart(LumeChartContainer, {
                props: {
                    margins: defaultMargins,
                    chartId: 'sales-chart',
                    chartTitle: 'Quarterly sales',
                    chartDescription: 'Bar chart comparing Q1 to Q4 revenue.',
                },
            });

            const figure = getByRole('figure');
            const titleEl = container.querySelector('svg > title');
            const descEl = container.querySelector('svg > desc');

            expect(figure.getAttribute('aria-labelledby')).toBe('sales-chart-title');
            expect(titleEl.id).toBe('sales-chart-title');
            expect(titleEl.textContent).toBe('Quarterly sales');
            expect(figure.getAttribute('aria-describedby')).toBe('sales-chart-desc');
            expect(descEl.id).toBe('sales-chart-desc');
            expect(descEl.textContent).toBe('Bar chart comparing Q1 to Q4 revenue.');
            expect(warnSpy).not.toHaveBeenCalled();

            warnSpy.mockRestore();
        });

        test('should generate unique per-instance title and desc IDs when multiple containers are rendered', () => {
            const first = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins, chartTitle: 'First', chartDescription: 'First chart' },
            });
            const second = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins, chartTitle: 'Second', chartDescription: 'Second chart' },
            });

            const firstFigure = first.container.querySelector('figure');
            const secondFigure = second.container.querySelector('figure');

            expect(firstFigure.getAttribute('aria-labelledby')).not.toBe(secondFigure.getAttribute('aria-labelledby'));
            expect(firstFigure.getAttribute('aria-describedby')).not.toBe(
                secondFigure.getAttribute('aria-describedby')
            );
        });

        test('should expose interactive descendants inside the SVG without hiding them behind role="img"', () => {
            const { container, getByRole } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins, chartTitle: 'Interactive chart' },
                slots: {
                    default: '<g role="button" tabindex="0" aria-label="Q1 bar" />',
                },
            });

            expect(container.querySelector('svg').getAttribute('role')).toBeNull();
            expect(getByRole('button', { name: 'Q1 bar' })).not.toBeNull();
        });

        test('should omit tabindex on the SVG when keyboardNavigable is false', () => {
            const { container } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins, chartTitle: 'Static chart' },
            });

            expect(container.querySelector('svg').hasAttribute('tabindex')).toBe(false);
        });

        test('should set tabindex="0" and emit focus, blur, and keydown when keyboardNavigable is true', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins, chartTitle: 'Navigable chart', keyboardNavigable: true },
            });

            const svg = container.querySelector('[data-j-chart-container__root=""]');
            expect(svg.getAttribute('tabindex')).toBe('0');

            await fireEvent.focus(svg);
            await fireEvent.keyDown(svg, { key: 'ArrowRight' });
            await fireEvent.blur(svg);

            expect(emitted().focus).toHaveLength(1);
            expect(emitted().keydown).toHaveLength(1);
            expect(emitted().blur).toHaveLength(1);
        });
    });

    describe('Events API', () => {
        it('should emit click when user clicks the SVG container', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            await fireEvent.click(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(1);
        });

        it('should emit mouseenter when pointer enters the SVG container', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            await fireEvent.mouseEnter(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('mouseenter');
            expect(emitted().mouseenter).toHaveLength(1);
        });

        it('should emit mouseleave when pointer leaves the SVG container', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            await fireEvent.mouseLeave(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('mouseleave');
            expect(emitted().mouseleave).toHaveLength(1);
        });

        it('should emit resize when the container receives a resize event', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            await fireEvent(container.querySelector('[data-j-chart-container]'), new Event('resize'));

            expect(emitted()).toHaveProperty('resize');
            expect(emitted().resize).toHaveLength(1);
        });
    });
});
