import { fireEvent } from '@testing-library/vue';

import LumePoint from '@/components/core/lume-point';

import { renderChart } from '@test/unit/render-chart';

const props = { x: 50, y: 50 };

describe('LumePoint', () => {
    test('should render a point when coordinates are provided', () => {
        const { container } = renderChart(LumePoint, { svg: true, props });

        expect(container.querySelector('[data-j-point]')).not.toBeNull();
    });

    test('should use the active radius when active is true', () => {
        const defaultRadius = '4';
        const { container } = renderChart(LumePoint, {
            svg: true,
            props: { ...props, active: true },
        });

        expect(container.querySelector('[data-j-point]').getAttribute('r')).toEqual(defaultRadius);
    });

    test('should use the visible radius when visible is true', () => {
        const visibleRadius = '3';
        const { container } = renderChart(LumePoint, {
            svg: true,
            props: { ...props, visible: true },
        });

        expect(container.querySelector('[data-j-point]').getAttribute('r')).toEqual(visibleRadius);
    });

    test('should use the custom radius when active is true', () => {
        const radius = 10;
        const { container } = renderChart(LumePoint, {
            svg: true,
            props: { ...props, radius, active: true },
        });

        expect(container.querySelector('[data-j-point]').getAttribute('r')).toEqual(radius.toString());
    });

    test('should apply the stroke color when a custom color is provided', () => {
        const color = '02';
        const { container } = renderChart(LumePoint, {
            svg: true,
            props: { ...props, color },
        });

        expect(container.querySelector('[data-j-point]').classList.contains(`lume-stroke--${color}`)).toBe(true);
    });

    describe('Events API', () => {
        it('should emit click when user clicks the point', async () => {
            const { container, emitted } = renderChart(LumePoint, { svg: true, props });

            await fireEvent.click(container.querySelector('circle.lume-point'));

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(1);
        });
    });
});
