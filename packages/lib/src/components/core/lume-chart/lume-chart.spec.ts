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
});
