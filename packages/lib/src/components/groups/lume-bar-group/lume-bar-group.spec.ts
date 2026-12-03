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
});
