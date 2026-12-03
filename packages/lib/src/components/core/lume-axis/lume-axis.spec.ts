import { nextTick } from 'vue';
import { fireEvent } from '@testing-library/vue';
import { scaleBand, scaleLinear } from 'd3';

import LumeAxis from './lume-axis.vue';

import { renderChart } from '@test/unit/render-chart';
import { labels } from '@test/unit/mock-data';

import { type Scale } from '@/composables/scales';
import { AXIS_GHOST_PADDING } from '@/utils/constants';

import { yOptions } from './defaults';

const width = 640;
const scale: Scale = scaleBand<number>()
    .domain(labels.map((_, i) => i))
    .range([0, width]);

describe('lume-axis.vue', () => {
    test('mounts component and sets prop values', () => {
        const { container, emitted } = renderChart(LumeAxis, {
            svg: true,
            props: {
                scale,
            },
        });

        const el = container.querySelector('[data-j-axis]');
        expect(el).not.toBeNull();
        const ticks = container.querySelectorAll('[data-j-axis__tick]');
        expect(ticks).toHaveLength(7);
        expect(emitted().mouseover).toBeFalsy();
    });

    test('mounts component and sets custom value for skip option to false', () => {
        const { container } = renderChart(LumeAxis, {
            svg: true,
            props: {
                scale,
                options: { skip: false },
            },
        });

        expect(
            Array.from(container.querySelectorAll('[data-j-axis__tick]')).filter(record =>
                record.classList.contains('axis__tick--hidden')
            )
        ).toHaveLength(0);
    });

    test('mounts component and sets custom value for skip option to 2', async () => {
        const skip = 2;
        const { container } = renderChart(LumeAxis, {
            svg: true,
            props: {
                scale,
                options: { skip },
            },
        });

        await nextTick();

        expect(
            Array.from(container.querySelectorAll('[data-j-axis__tick]')).filter(record =>
                record.classList.contains('axis__tick--hidden')
            )
        ).toHaveLength(Math.ceil(labels.length / skip));
    });

    describe('tickAlign option', () => {
        const CHAR_WIDTH = 10;
        const yLinearScale = scaleLinear().domain([0, 1000]).range([300, 0]);
        const yBandScale = scaleBand<string>().domain(['A', 'Bbbb', 'Cc']).range([0, 300]);

        const getLabels = (container: Element) =>
            Array.from(container.querySelectorAll('[data-j-axis__tick] .axis__label'));
        const getGhosts = (container: Element) =>
            Array.from(container.querySelectorAll('[data-j-axis__tick] .axis__ghost'));

        // jsdom doesn't implement SVG text measurement
        beforeAll(() => {
            Object.assign(Element.prototype, {
                getComputedTextLength(this: Element) {
                    return this.textContent.trim().length * CHAR_WIDTH;
                },
            });
        });

        afterAll(() => {
            Reflect.deleteProperty(Element.prototype, 'getComputedTextLength');
        });

        test('right-aligns y axis labels by default', async () => {
            const { container } = renderChart(LumeAxis, {
                svg: true,
                props: { scale: yLinearScale, type: 'y' },
            });

            await nextTick();

            getLabels(container).forEach(label => {
                expect(label.getAttribute('text-anchor')).toBe('end');
                expect(label.getAttribute('x')).toBe(String(-yOptions.tickPadding));
            });
        });

        test.each([
            ['linear', yLinearScale, '1000'],
            ['band', yBandScale, 'Bbbb'],
        ])('left-aligns %s y axis labels on the widest label with tickAlign: start', async (_, yScale, widestLabel) => {
            const tickPadding = 8;
            const { container } = renderChart(LumeAxis, {
                svg: true,
                props: {
                    scale: yScale as Scale,
                    type: 'y',
                    options: { tickAlign: 'start', tickPadding },
                },
            });

            await nextTick();

            const maxLabelWidth = widestLabel.length * CHAR_WIDTH;
            const renderedLabels = getLabels(container);

            expect(renderedLabels.length).toBeGreaterThan(1);
            renderedLabels.forEach(label => {
                expect(label.getAttribute('text-anchor')).toBe('start');
                expect(label.getAttribute('x')).toBe(String(-(maxLabelWidth + tickPadding)));
            });

            const ghostWidth = maxLabelWidth + tickPadding + AXIS_GHOST_PADDING;
            getGhosts(container).forEach(ghost => {
                expect(ghost.getAttribute('x')).toBe(String(-ghostWidth));
                expect(ghost.getAttribute('width')).toBe(String(ghostWidth));
            });
        });

        test('ignores tickAlign on x axes', async () => {
            const { container } = renderChart(LumeAxis, {
                svg: true,
                props: { scale, type: 'x', options: { tickAlign: 'start' } },
            });

            await nextTick();

            getLabels(container).forEach(label => {
                expect(label.getAttribute('text-anchor')).toBe('middle');
            });
        });
    });

    describe('Events API', () => {
        it('should dispatch `click` if user clicks an axis tick', async () => {
            const { container, emitted } = renderChart(LumeAxis, { svg: true, props: { scale } });

            const ticks = container.querySelectorAll('[data-j-axis__tick=""]');

            await fireEvent.click(ticks[0]);
            await fireEvent.click(ticks[3]);

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(2);
        });

        it('should dispatch `mouseenter` if user mouses over an axis tick', async () => {
            const { container, emitted } = renderChart(LumeAxis, { svg: true, props: { scale } });

            const ticks = container.querySelectorAll('[data-j-axis__tick=""]');

            await fireEvent.mouseEnter(ticks[0]);
            await fireEvent.mouseEnter(ticks[3]);

            expect(emitted()).toHaveProperty('mouseenter');
            expect(emitted().mouseenter).toHaveLength(2);
        });

        it('should dispatch `mouseleave` if user moves mouse away from an axis', async () => {
            const { container, emitted } = renderChart(LumeAxis, { svg: true, props: { scale } });

            await fireEvent.mouseLeave(container.querySelector('[data-j-axis]'));

            expect(emitted()).toHaveProperty('mouseleave');
            expect(emitted().mouseleave).toHaveLength(1);
        });
    });
});
