import { fireEvent } from '@testing-library/vue';

import LumeOverlayGroup from './lume-overlay-group.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, xScale, yScale } from '@test/unit/mock-data';

const defaultProps = { data, xScale, yScale };

describe('LumeOverlayGroup', () => {
    test('should render the overlay group when data and scales are provided', () => {
        const { container } = renderChart(LumeOverlayGroup, {
            svg: true,
            props: defaultProps,
        });

        expect(container.querySelector('[data-j-lume-overlay-group]')).not.toBeNull();
    });

    test('should emit internal hover events with indices when pointer moves over bars', async () => {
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
        it('should emit click with indices when user clicks bars', async () => {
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
