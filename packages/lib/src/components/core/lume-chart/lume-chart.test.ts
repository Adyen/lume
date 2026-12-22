import { fireEvent, waitFor } from '@testing-library/vue';
import LumeChart from './lume-chart.vue';

import { renderChart } from '@test/unit/render-chart';
import { useCustomBoundingRectClient, useCustomResizeObserver } from '@test/unit/reusable.test';
import { data, labels, xScale, yScale } from '@test/unit/mock-data';

const defaultProps = {
    data,
    labels,
    xScale,
    yScale,
};

describe('LumeChart', () => {
    useCustomResizeObserver();
    useCustomBoundingRectClient();

    test('should render without a tooltip when mounted with data', () => {
        const { container } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: defaultProps,
        });

        const el = container.querySelector('[data-j-lume-chart]');
        expect(el).not.toBeNull();
        expect(el.querySelector('[data-j-lume-chart__tooltip]')).toBeNull();
    });

    test('should render without a tooltip when values are null', () => {
        const { container } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: {
                ...defaultProps,
                data: [
                    {
                        values: [null, null, null, null, null, null, null],
                        label: 'mock data',
                    },
                ],
            },
        });

        const el = container.querySelector('[data-j-lume-chart]');
        expect(el).not.toBeNull();
        expect(el.querySelector('[data-j-lume-chart__tooltip]')).toBeNull();
    });

    test('should hide the tooltip when withTooltip is false', () => {
        const { container } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: {
                ...defaultProps,
                options: {
                    withTooltip: false,
                },
            },
        });

        expect(container.querySelector('[data-j-lume-chart__tooltip]')).toBeNull();
    });

    test('should hide axes when withAxes is false', () => {
        const { container } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: {
                ...defaultProps,
                options: {
                    withAxes: false,
                },
            },
        });

        expect(container.querySelector('[data-j-lume-chart__axes]')).toBeNull();
    });

    test('should render the negative values region when data contains negative values', () => {
        const { container } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: {
                ...defaultProps,
                data: [
                    {
                        values: data[0].values.map(({ value }) => ({ value: -1 * value })),
                    },
                ],
            },
        });

        expect(container.querySelector('[data-j-lume-chart__negative-values]')).not.toBeNull();
    });

    test('should emit legend-click when user clicks a legend item', async () => {
        const { container, emitted, queryAllByRole } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: defaultProps,
        });

        expect(queryAllByRole('button')).toHaveLength(0);

        await fireEvent.click(container.querySelector('[data-j-chart-legend__symbol-wrapper]'));

        expect(emitted()['legend-click']).toBeTruthy();
    });

    test('should render legend items as buttons when a legend-click listener is attached', async () => {
        const onLegendClick = vi.fn();
        const Wrapper = {
            components: { LumeChart },
            props: ['chartProps', 'onLegendClick'],
            template:
                '<lume-chart v-bind="chartProps" @legend-click="onLegendClick"><template #groups>Mock groups</template></lume-chart>',
        };

        const { getAllByRole } = renderChart(Wrapper, {
            props: { chartProps: defaultProps, onLegendClick },
        });

        const buttons = getAllByRole('button');
        expect(buttons).toHaveLength(defaultProps.data.length);

        await fireEvent.click(buttons[0]);
        expect(onLegendClick).toHaveBeenCalledTimes(1);
    });

    test('should use visible title as the figure accessible name when chartTitle is not provided', () => {
        const { container, getByRole } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: {
                ...defaultProps,
                title: 'Monthly Revenue',
            },
        });

        const figure = getByRole('figure');
        const titleEl = container.querySelector('svg > title');

        expect(figure.getAttribute('aria-labelledby')).toBe(titleEl.id);
        expect(titleEl.textContent).toBe('Monthly Revenue');
    });

    test('should prefer chartTitle over title and forward chartDescription to the figure', () => {
        const { container, getByRole } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: {
                ...defaultProps,
                title: 'Revenue',
                chartTitle: 'Monthly Revenue in EUR',
                chartDescription: 'Shows steady growth from January to July.',
            },
        });

        const figure = getByRole('figure');
        const titleEl = container.querySelector('svg > title');
        const descEl = container.querySelector('svg > desc');

        expect(figure.getAttribute('aria-labelledby')).toBe(titleEl.id);
        expect(titleEl.textContent).toBe('Monthly Revenue in EUR');
        expect(figure.getAttribute('aria-describedby')).toBe(descEl.id);
        expect(descEl.textContent).toBe('Shows steady growth from January to July.');
    });

    test('should fall back to the y-axis title for the figure accessible name on vertical charts', () => {
        const { container, getByRole } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: {
                ...defaultProps,
                options: {
                    yAxisOptions: { title: 'Sales (EUR)' },
                },
            },
        });

        const figure = getByRole('figure');
        const titleEl = container.querySelector('svg > title');

        expect(figure.getAttribute('aria-labelledby')).toBe(titleEl.id);
        expect(titleEl.textContent).toBe('Sales (EUR)');
    });

    test('should fall back to the x-axis title for the figure accessible name on horizontal charts', () => {
        const { container, getByRole } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: {
                ...defaultProps,
                orientation: 'horizontal',
                options: {
                    xAxisOptions: { title: 'Conversions' },
                    yAxisOptions: { title: 'Channel' },
                },
            },
        });

        const figure = getByRole('figure');
        const titleEl = container.querySelector('svg > title');

        expect(figure.getAttribute('aria-labelledby')).toBe(titleEl.id);
        expect(titleEl.textContent).toBe('Conversions');
    });

    describe('Events API', () => {
        it('should emit rendered once when mounted', () => {
            const { emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            expect(emitted()).toHaveProperty('rendered');
            expect(emitted().rendered).toHaveLength(1);
        });

        it('should emit resize when chart container size changes', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            const initialCount = emitted().resize?.length ?? 0;

            await fireEvent(container.querySelector('[data-j-chart-container]'), new Event('resize'));

            expect(emitted()).toHaveProperty('resize');
            expect(emitted().resize.length).toBeGreaterThan(initialCount);
        });

        it('should emit data-changed when data changes', async () => {
            const { emitted, updateProps } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await updateProps({ data: [...defaultProps.data] });

            expect(emitted()).toHaveProperty('data-changed');
            expect(emitted()['data-changed']).toHaveLength(1);
        });

        it('should emit labels-changed when labels change', async () => {
            const { emitted, updateProps } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await updateProps({ labels: [...defaultProps.labels] });

            expect(emitted()).toHaveProperty('labels-changed');
            expect(emitted()['labels-changed']).toHaveLength(1);
        });

        it('should emit chart-click when user clicks the SVG container', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await fireEvent.click(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('chart-click');
            expect(emitted()['chart-click']).toHaveLength(1);
        });

        it('should emit chart-mouseenter when pointer enters the SVG container', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await fireEvent.mouseEnter(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('chart-mouseenter');
            expect(emitted()['chart-mouseenter']).toHaveLength(1);
        });

        it('should emit chart-mouseleave when pointer leaves the SVG container', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await fireEvent.mouseLeave(container.querySelector('[data-j-chart-container__root=""]'));

            await waitFor(() => {
                expect(emitted()).toHaveProperty('chart-mouseleave');
                expect(emitted()['chart-mouseleave']).toHaveLength(1);
            });
        });

        describe('Events API - Axes, Legend', () => {
            it('should emit axis events when user clicks or hovers an axis', async () => {
                const { container, emitted } = renderChart(LumeChart, {
                    slots: { groups: 'Mock groups' },
                    props: defaultProps,
                });

                const xAxis = container.querySelector('[data-j-lume-chart__x-axis=""]');
                const xAxisTick = xAxis.querySelector('[data-j-axis__tick=""]');
                const yAxis = container.querySelector('[data-j-lume-chart__y-axis=""]');
                const yAxisTick = yAxis.querySelector('[data-j-axis__tick=""]');

                await fireEvent.click(xAxisTick);
                await fireEvent.mouseEnter(xAxisTick);
                await fireEvent.mouseLeave(xAxis);

                await fireEvent.click(yAxisTick);
                await fireEvent.mouseEnter(yAxisTick);
                await fireEvent.mouseLeave(yAxis);

                expect(emitted()).toHaveProperty('axis-click');
                expect(emitted()['axis-click']).toHaveLength(2);

                expect(emitted()).toHaveProperty('axis-mouseenter');
                expect(emitted()['axis-mouseenter']).toHaveLength(2);

                expect(emitted()).toHaveProperty('axis-mouseleave');
                expect(emitted()['axis-mouseleave']).toHaveLength(2);
            });

            it('should emit legend events when user clicks or hovers the legend', async () => {
                const { container, emitted } = renderChart(LumeChart, {
                    slots: { groups: 'Mock groups' },
                    props: defaultProps,
                });

                const legend = container.querySelector('[data-j-lume-chart__legend=""]');
                const legendItem = legend.querySelector('[data-j-chart-legend__symbol-wrapper=""]');

                await fireEvent.click(legendItem);
                await fireEvent.mouseEnter(legendItem);
                await fireEvent.mouseLeave(legend);

                expect(emitted()).toHaveProperty('legend-click');
                expect(emitted()['legend-click']).toHaveLength(1);

                expect(emitted()).toHaveProperty('legend-mouseenter');
                expect(emitted()['legend-mouseenter']).toHaveLength(1);

                expect(emitted()).toHaveProperty('legend-mouseleave');
                expect(emitted()['legend-mouseleave']).toHaveLength(1);
            });
        });
    });

    describe('Hover, Tooltip & External hoveredIndex', () => {
        test('should show and hide the tooltip when external hoveredIndex changes', async () => {
            const { container, emitted, updateProps } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: { ...defaultProps, hoveredIndex: -1 },
            });

            await updateProps({ hoveredIndex: 1 });
            await waitFor(() => {
                expect(container.querySelector('[data-j-lume-chart__tooltip]')).not.toBeNull();
            });

            await updateProps({ hoveredIndex: 2 });
            expect(emitted()['hovered-index-changed']).toBeTruthy();

            await updateProps({ hoveredIndex: -1 });
            await waitFor(() => {
                expect(container.querySelector('[data-j-lume-chart__tooltip]')).toBeNull();
            });
        });

        test('should warn when external hoveredIndex is out of bounds', async () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(vi.fn);
            try {
                const { updateProps } = renderChart(LumeChart, {
                    slots: { groups: 'Mock groups' },
                    props: defaultProps,
                });

                await updateProps({ hoveredIndex: 999 });
                expect(warnSpy).toHaveBeenCalled();
            } finally {
                warnSpy.mockRestore();
            }
        });

        test('should ignore hover events when withHover is false', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: { ...defaultProps, options: { withHover: false } },
            });

            const xAxisTick = container.querySelector('[data-j-lume-chart__x-axis=""] [data-j-axis__tick=""]');
            await fireEvent.mouseEnter(xAxisTick);

            expect(emitted()['hovered-index-changed']).toBeUndefined();
        });

        test('should hide the interactive tooltip when pointer leaves the tooltip', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: {
                    ...defaultProps,
                    options: {
                        tooltipOptions: {
                            targetElement: 'self',
                            withPointerEvents: true,
                        },
                    },
                },
            });

            const xAxisTick = container.querySelector('[data-j-lume-chart__x-axis=""] [data-j-axis__tick=""]');
            await fireEvent.mouseEnter(xAxisTick);
            // Re-entering same index should not emit a second hovered-index-changed
            await fireEvent.mouseEnter(xAxisTick);
            expect(emitted()['hovered-index-changed']).toHaveLength(1);

            await waitFor(() => {
                expect(container.querySelector('[data-j-tooltip]')).not.toBeNull();
            });

            const tooltip = container.querySelector('[data-j-tooltip]');
            await fireEvent.mouseEnter(tooltip);
            await fireEvent.mouseLeave(container.querySelector('[data-j-chart-container__root=""]'));

            // Leaving the tooltip closes it
            await fireEvent.mouseLeave(tooltip);
            await waitFor(() => {
                expect(container.querySelector('[data-j-lume-chart__tooltip]')).toBeNull();
            });
        });

        test('should hide the custom-target tooltip when pointer leaves the chart', async () => {
            const customTarget = document.createElement('div');
            const { container } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: {
                    ...defaultProps,
                    options: {
                        tooltipOptions: { targetElement: customTarget },
                    },
                },
            });

            const xAxisTick = container.querySelector('[data-j-lume-chart__x-axis=""] [data-j-axis__tick=""]');
            await fireEvent.mouseEnter(xAxisTick);

            await waitFor(() => {
                expect(container.querySelector('[data-j-lume-chart__tooltip]')).not.toBeNull();
            });

            await fireEvent.mouseLeave(container.querySelector('[data-j-chart-container__root=""]'));

            await waitFor(() => {
                expect(container.querySelector('[data-j-lume-chart__tooltip]')).toBeNull();
            });
        });

        test('should log an error when the groups slot is missing', () => {
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(vi.fn);
            try {
                renderChart(LumeChart, { props: defaultProps });
                expect(errorSpy).toHaveBeenCalledWith('"groups" `<slot>` must have content.');
            } finally {
                errorSpy.mockRestore();
            }
        });

        test('should render custom slots and hide disabled legends when configured', async () => {
            const { container } = renderChart(LumeChart, {
                props: { ...defaultProps, title: 'Revenue' },
                slots: {
                    groups: 'Mock groups',
                    controls: '<div data-test-controls>Controls</div>',
                    legend: '<div data-test-legend>Custom Legend</div>',
                    'tooltip-content': '<div data-test-tooltip-content>Custom Tooltip</div>',
                },
            });

            expect(container.querySelector('[data-test-controls]')).not.toBeNull();
            expect(container.querySelector('[data-test-legend]')).not.toBeNull();

            const xAxisTick = container.querySelector('[data-j-lume-chart__x-axis=""] [data-j-axis__tick=""]');
            await fireEvent.mouseEnter(xAxisTick);
            await waitFor(() => {
                expect(container.querySelector('[data-test-tooltip-content]')).not.toBeNull();
            });

            const { container: noLegendContainer } = renderChart(LumeChart, {
                props: { ...defaultProps, options: { withLegend: false } },
                slots: { groups: 'Mock groups' },
            });
            expect(noLegendContainer.querySelector('[data-j-lume-chart__legend]')).toBeNull();
        });
    });

    describe('Keyboard navigation', () => {
        test('should focus the first usable point and navigate with Arrow, Home, End, Escape, and blur', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: {
                    ...defaultProps,
                    data: [{ values: [10, 20, 30], label: 'Series A' }],
                    labels: ['Jan', 'Feb', 'Mar'],
                },
            });

            const svg = container.querySelector('[data-j-chart-container__root=""]');
            expect(svg.getAttribute('tabindex')).toBe('0');

            await fireEvent.focus(svg);
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 0, oldIndex: -1 }]);

            await fireEvent.keyDown(svg, { key: 'ArrowRight' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 1, oldIndex: 0 }]);

            await fireEvent.keyDown(svg, { key: 'ArrowDown' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 2, oldIndex: 1 }]);

            // Clamped at the end
            const countAtEnd = emitted()['hovered-index-changed'].length;
            await fireEvent.keyDown(svg, { key: 'ArrowRight' });
            expect(emitted()['hovered-index-changed']).toHaveLength(countAtEnd);

            await fireEvent.keyDown(svg, { key: 'ArrowLeft' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 1, oldIndex: 2 }]);

            await fireEvent.keyDown(svg, { key: 'Home' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 0, oldIndex: 1 }]);

            await fireEvent.keyDown(svg, { key: 'End' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 2, oldIndex: 0 }]);

            // Escape clears active state while staying focused; a second Escape is a no-op;
            // ArrowRight re-enters from start, Escape again, ArrowLeft re-enters from end
            await fireEvent.keyDown(svg, { key: 'Escape' });
            expect(emitted()['update:hoveredIndex'].at(-1)).toEqual([-1]);

            await fireEvent.keyDown(svg, { key: 'Escape' });
            await fireEvent.keyDown(svg, { key: 'ArrowRight' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 0, oldIndex: -1 }]);

            await fireEvent.keyDown(svg, { key: 'Escape' });
            await fireEvent.keyDown(svg, { key: 'ArrowLeft' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 2, oldIndex: -1 }]);

            // Re-focusing while already active keeps the current index
            await fireEvent.focus(svg);
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 2, oldIndex: -1 }]);

            // Unhandled keys like Tab do not alter active index
            const countBeforeTab = emitted()['hovered-index-changed'].length;
            await fireEvent.keyDown(svg, { key: 'Tab' });
            expect(emitted()['hovered-index-changed']).toHaveLength(countBeforeTab);

            // Blur clears active state; a second blur is a no-op
            await fireEvent.blur(svg);
            expect(emitted()['update:hoveredIndex'].at(-1)).toEqual([-1]);
            await fireEvent.blur(svg);
        });

        test('should skip all-null data indices during keyboard navigation', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: {
                    ...defaultProps,
                    data: [{ values: [null, 10, null, 30], label: 'Series A' }],
                    labels: ['Jan', 'Feb', 'Mar', 'Apr'],
                },
            });

            const svg = container.querySelector('[data-j-chart-container__root=""]');

            await fireEvent.focus(svg);
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 1, oldIndex: -1 }]);

            await fireEvent.keyDown(svg, { key: 'ArrowRight' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 3, oldIndex: 1 }]);

            await fireEvent.keyDown(svg, { key: 'ArrowUp' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 1, oldIndex: 3 }]);
        });

        test('should keep active index predictable when data shrinks or becomes empty while focused', async () => {
            const { container, emitted, updateProps } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: {
                    ...defaultProps,
                    data: [{ values: [10, 20, 30, 40], label: 'Series A' }],
                    labels: ['Jan', 'Feb', 'Mar', 'Apr'],
                },
            });

            const svg = container.querySelector('[data-j-chart-container__root=""]');
            await fireEvent.focus(svg);
            await fireEvent.keyDown(svg, { key: 'End' });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 3, oldIndex: 0 }]);

            // Replace index 3 with null while keeping closer index 0 and farther index 4 (tests nearest comparator)
            await updateProps({
                data: [{ values: [10, 20, null, null, 50], label: 'Series A' }],
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
            });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 4, oldIndex: 3 }]);

            // Shrink data so index 4 no longer exists; snaps to nearest usable index (1)
            await updateProps({
                data: [{ values: [10, 20], label: 'Series A' }],
                labels: ['Jan', 'Feb'],
            });
            expect(emitted()['hovered-index-changed'].at(-1)).toEqual([{ newIndex: 1, oldIndex: 4 }]);

            // Empty data clears active index
            await updateProps({
                data: [{ values: [], label: 'Series A' }],
                labels: [],
            });
            expect(emitted()['update:hoveredIndex'].at(-1)).toEqual([-1]);
        });

        test('should omit tabindex and ignore keyboard events when withHover is false or data is empty', async () => {
            const { container: noHoverContainer, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: { ...defaultProps, options: { withHover: false } },
            });
            const noHoverSvg = noHoverContainer.querySelector('[data-j-chart-container__root=""]');
            expect(noHoverSvg.hasAttribute('tabindex')).toBe(false);

            await fireEvent.focus(noHoverSvg);
            await fireEvent.keyDown(noHoverSvg, { key: 'ArrowRight' });
            expect(emitted()['hovered-index-changed']).toBeUndefined();

            const { container: emptyContainer } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: { ...defaultProps, data: [{ values: [], label: 'Empty' }], labels: [] },
            });
            expect(emptyContainer.querySelector('[data-j-chart-container__root=""]').hasAttribute('tabindex')).toBe(
                false
            );
        });
    });
});
