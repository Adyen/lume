import { fireEvent } from '@testing-library/vue';

import LumePoint from '@/components/core/lume-point';

import { renderChart } from '@test/unit/render-chart';

const props = { x: 50, y: 50 };

describe('lume-point.vue', () => {
    test('mounts component', () => {
        const { container } = renderChart(LumePoint, { svg: true, props });

        expect(container.querySelector('[data-j-point]')).not.toBeNull();
    });

    test('mounts component with active set to true', () => {
        const defaultRadius = '4';
        const { container } = renderChart(LumePoint, {
            svg: true,
            props: { ...props, active: true },
        });

        expect(container.querySelector('[data-j-point]').getAttribute('r')).toEqual(defaultRadius);
    });

    test('mounts component with visible set to true', () => {
        const visibleRadius = '3';
        const { container } = renderChart(LumePoint, {
            svg: true,
            props: { ...props, visible: true },
        });

        expect(container.querySelector('[data-j-point]').getAttribute('r')).toEqual(visibleRadius);
    });

    test('mounts component with active set to true and custom radius', () => {
        const radius = 10;
        const { container } = renderChart(LumePoint, {
            svg: true,
            props: { ...props, radius, active: true },
        });

        expect(container.querySelector('[data-j-point]').getAttribute('r')).toEqual(radius.toString());
    });

    test('mounts component with custom color', () => {
        const color = '02';
        const { container } = renderChart(LumePoint, {
            svg: true,
            props: { ...props, color },
        });

        expect(container.querySelector('[data-j-point]').classList.contains(`lume-stroke--${color}`)).toBe(true);
    });

    describe('Events API', () => {
        it('should dispatch `click` if user clicks the point circle', async () => {
            const { container, emitted } = renderChart(LumePoint, { svg: true, props });

            await fireEvent.click(container.querySelector('circle.lume-point'));

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(1);
        });
    });
});
