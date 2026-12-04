import { scaleLinear } from 'd3';
import { fireEvent } from '@testing-library/vue';

import LumeBarGroup from './lume-bar-group.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, xScale, yScale } from '@test/unit/mock-data';

import type { Orientation } from '@/types/utils';

const orientation: Orientation = 'horizontal';

const defaultProps = {
    data,
    xScale,
    yScale,
};

describe('bar-group.vue', () => {
    test('mounts component', () => {
        const { container } = renderChart(LumeBarGroup, { svg: true, props: defaultProps });

        expect(container.querySelector('[data-j-bars-group]')).not.toBeNull();
        expect(container.querySelector('[data-j-lume-bar]').classList.contains('lume-fill--skyblue')).toBe(true);
    });

    test('mounts component with horizontal orientation', () => {
        const { container } = renderChart(LumeBarGroup, {
            svg: true,
            props: {
                data,
                xScale: yScale,
                yScale: xScale,
                orientation,
            },
        });

        expect(container.querySelector('[data-j-bars-group]')).not.toBeNull();
        expect(container.querySelector('[data-j-lume-bar]').getAttribute('x')).toEqual('0');
    });

    describe('Events API', () => {
        it('should dispatch `bar-click` if user clicks a bar', async () => {
            const { container, emitted } = renderChart(LumeBarGroup, {
                svg: true,
                props: defaultProps,
            });

            const bars = container.querySelectorAll('[data-j-lume-bar=""]');

            await fireEvent.click(bars[0]);
            await fireEvent.click(bars[2]);

            expect(emitted()).toHaveProperty('bar-click');
            expect(emitted()['bar-click']).toHaveLength(2);
            expect(emitted()['bar-click'][0][0].index).toBe(0);
            expect(emitted()['bar-click'][1][0].index).toBe(2);
        });
    });

    test('logs an error when linear scale domain starts above 0', () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(vi.fn);
        try {
            const invalidYScale = scaleLinear().domain([10, 100]).range([100, 0]);
            renderChart(LumeBarGroup, {
                svg: true,
                props: { data, xScale, yScale: invalidYScale },
            });
            expect(errorSpy).toHaveBeenCalled();
        } finally {
            errorSpy.mockRestore();
        }
    });

    test.each(['grouped', 'stacked'])('renders %s bar group with multiple datasets', type => {
        const multiData = [
            { values: [{ value: 10 }, { value: 20 }], label: 'A', color: '01' },
            { values: [{ value: 15 }, { value: 25 }], label: 'B', color: '02' },
        ];
        const { container } = renderChart(LumeBarGroup, {
            svg: true,
            props: { data: multiData, labels: ['X', 'Y'], xScale, yScale, type },
        });

        expect(container.querySelectorAll('[data-j-lume-bar]')).toHaveLength(4);
    });
});
