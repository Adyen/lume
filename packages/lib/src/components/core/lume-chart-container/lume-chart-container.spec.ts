import { fireEvent } from '@testing-library/vue';

import LumeChartContainer from './lume-chart-container.vue';

import { renderChart } from '@test/unit/render-chart';
import { useCustomBoundingRectClient, useCustomResizeObserver } from '@test/unit/reusable.test';

const defaultMargins = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
};

describe('chart-container.vue', () => {
    useCustomResizeObserver();
    useCustomBoundingRectClient();

    test('mounts component', () => {
        const { container, emitted } = renderChart(LumeChartContainer, {
            props: { margins: defaultMargins },
        });

        expect(container.querySelector('[data-j-chart-container]')).not.toBeNull();
        expect(emitted().mouseleave).toBeFalsy();
        expect(emitted().resize).toBeFalsy();
    });

    test('mounts component and set custom margin values', () => {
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

    describe('Events API', () => {
        it('should dispatch `click` if user clicks the <svg> container', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            await fireEvent.click(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(1);
        });

        it('should dispatch `mouseenter` if user mouses over the <svg> container', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            await fireEvent.mouseEnter(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('mouseenter');
            expect(emitted().mouseenter).toHaveLength(1);
        });

        it('should dispatch `mouseleave` if user moves mouse away from the <svg> container', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            await fireEvent.mouseLeave(container.querySelector('[data-j-chart-container__root=""]'));

            expect(emitted()).toHaveProperty('mouseleave');
            expect(emitted().mouseleave).toHaveLength(1);
        });

        it('should dispatch `resize` if <svg> container changes dimensions', async () => {
            const { container, emitted } = renderChart(LumeChartContainer, {
                props: { margins: defaultMargins },
            });

            await fireEvent(container.querySelector('[data-j-chart-container]'), new Event('resize'));

            expect(emitted()).toHaveProperty('resize');
            expect(emitted().resize).toHaveLength(1);
        });
    });
});
