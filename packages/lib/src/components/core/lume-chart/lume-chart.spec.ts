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

describe('lume-chart.vue', () => {
    useCustomResizeObserver();
    useCustomBoundingRectClient();

    test('mounts component and sets prop values', () => {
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

    test('mounts component with empty (null) data', () => {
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

    test('mounts component with tooltip disabled', () => {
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

    test('mounts component with axes disabled', () => {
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

    test('mounts component with negative values', () => {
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

    test('should propagate click event to parent, coming from the legend', async () => {
        const { container, emitted } = renderChart(LumeChart, {
            slots: {
                groups: 'Mock groups',
            },
            props: defaultProps,
        });

        await fireEvent.click(container.querySelector('[data-j-chart-legend__symbol-wrapper]'));

        expect(emitted()['legend-click']).toBeTruthy();
    });

    describe('Events API', () => {
        it('should dispatch `rendered` once when mounted', () => {
            const { emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            expect(emitted()).toHaveProperty('rendered');
            expect(emitted().rendered).toHaveLength(1);
        });

        it('should dispatch `resize` when chart container size changes', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            const initialCount = emitted().resize?.length ?? 0;

            await fireEvent(container.querySelector('[data-j-chart-container]'), new Event('resize'));

            expect(emitted()).toHaveProperty('resize');
            expect(emitted().resize.length).toBeGreaterThan(initialCount);
        });

        it('should dispatch `data-changed` if provided data changes', async () => {
            const { emitted, updateProps } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await updateProps({ data: [...defaultProps.data] });

            expect(emitted()).toHaveProperty('data-changed');
            expect(emitted()['data-changed']).toHaveLength(1);
        });

        it('should dispatch `labels-changed` if provided labels changes', async () => {
            const { emitted, updateProps } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await updateProps({ labels: [...defaultProps.labels] });

            expect(emitted()).toHaveProperty('labels-changed');
            expect(emitted()['labels-changed']).toHaveLength(1);
        });

        it('should dispatch `chart-click` if user clicks somewhere in the SVG element', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await fireEvent.click(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('chart-click');
            expect(emitted()['chart-click']).toHaveLength(1);
        });

        it('should dispatch `chart-mouseenter` if user moves mouse over the SVG element', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: defaultProps,
            });

            await fireEvent.mouseEnter(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('chart-mouseenter');
            expect(emitted()['chart-mouseenter']).toHaveLength(1);
        });

        it('should dispatch `chart-mouseleave` if user moves mouse over the SVG element', async () => {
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
            it('should dispatch `axis-` events if user clicks or hovers any axis', async () => {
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

            it('should dispatch `legend-` events if user clicks or hovers the chart legend', async () => {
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
        test('opens and hides tooltip via external hoveredIndex prop', async () => {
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

        test('warns when external hoveredIndex is out of bounds', async () => {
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

        test('respects withHover: false and skips duplicate hover index', async () => {
            const { container, emitted } = renderChart(LumeChart, {
                slots: { groups: 'Mock groups' },
                props: { ...defaultProps, options: { withHover: false } },
            });

            const xAxisTick = container.querySelector('[data-j-lume-chart__x-axis=""] [data-j-axis__tick=""]');
            await fireEvent.mouseEnter(xAxisTick);

            expect(emitted()['hovered-index-changed']).toBeUndefined();
        });

        test('supports tooltipOptions targetElement self, custom element, and withPointerEvents', async () => {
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

        test('supports custom tooltip targetElement and hides tooltip on chart mouseleave', async () => {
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

        test('logs an error when mounted without groups slot', () => {
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(vi.fn);
            try {
                renderChart(LumeChart, { props: defaultProps });
                expect(errorSpy).toHaveBeenCalledWith('"groups" `<slot>` must have content.');
            } finally {
                errorSpy.mockRestore();
            }
        });

        test('renders custom controls, legend, and tooltip slots and respects withLegend: false', async () => {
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
});
