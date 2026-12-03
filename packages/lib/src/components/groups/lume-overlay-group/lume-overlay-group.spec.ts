import { fireEvent } from '@testing-library/vue';

import LumeOverlayGroup from './lume-overlay-group.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, xScale, yScale } from '@test/unit/mock-data';

const defaultProps = { data, xScale, yScale };

describe('lume-overlay-group.vue', () => {
    test('mounts component and sets prop values', () => {
        const { container } = renderChart(LumeOverlayGroup, {
            svg: true,
            props: defaultProps,
        });

        expect(container.querySelector('[data-j-lume-overlay-group]')).not.toBeNull();
    });

    test('emits internal hover event with index', async () => {
        const { container, emitted } = renderChart(LumeOverlayGroup, {
            svg: true,
            props: defaultProps,
        });

        const bars = container.querySelectorAll('.lume-bar');

        await fireEvent.mouseOver(bars[0]);
        await fireEvent.mouseOver(bars[2]);

        expect(emitted()).toHaveProperty('lume__internal--hover');
        expect(emitted()['lume__internal--hover']).toHaveLength(2);
        expect(emitted()['lume__internal--hover'][0][0]).toBe(0);
        expect(emitted()['lume__internal--hover'][1][0]).toBe(2);
    });

    describe('Events API', () => {
        it('should dispatch `click` if user clicks a bar', async () => {
            const { container, emitted } = renderChart(LumeOverlayGroup, {
                svg: true,
                props: defaultProps,
            });

            const bars = container.querySelectorAll('.lume-bar');

            await fireEvent.click(bars[0]);
            await fireEvent.click(bars[2]);

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(2);
            expect(emitted().click[0][0].index).toBe(0);
            expect(emitted().click[1][0].index).toBe(2);
        });
    });
});
