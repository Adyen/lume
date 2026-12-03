import { ref } from 'vue';
import { fireEvent } from '@testing-library/vue';

import LumeLineGroup from './lume-line-group.vue';

import { renderChart } from '@test/unit/render-chart';
import { data, xScale, yScale } from '@test/unit/mock-data';

import { getXByIndex } from '@/composables/scales';

const defaultProps = { data, xScale, yScale };
const defaultProvide = {
    tooltipAnchorAttributes() {
        return ref([]);
    },
};

describe('lume-line-group.vue', () => {
    test('mounts component and sets prop values', () => {
        const { container } = renderChart(LumeLineGroup, {
            svg: true,
            props: defaultProps,
            provide: defaultProvide,
        });

        const el = container.querySelector('[data-j-lume-line-group]');
        expect(el).not.toBeNull();
        expect(el.querySelector('[data-j-lume-line-group__points]')).not.toBeNull();
        expect(el.getAttribute('d')).toBeNull();
    });

    test('mounts and creates path if hoveredIndex is set', () => {
        const hoveredIndex = 1;
        const peak = data[0].values[hoveredIndex].value;
        const x = getXByIndex(xScale, hoveredIndex);
        const d = `M ${x},${yScale.range()[1]}
        V ${yScale(peak)}`;

        const { container } = renderChart(LumeLineGroup, {
            svg: true,
            props: {
                ...defaultProps,
                hoveredIndex,
            },
            provide: defaultProvide,
        });

        const el = container.querySelector('[data-j-lume-line-group__overlay-line]');
        expect(el.getAttribute('d')).toEqual(d);
    });

    test('mounts without points (via prop)', () => {
        const { container } = renderChart(LumeLineGroup, {
            svg: true,
            props: { ...defaultProps, withPoints: false },
            provide: defaultProvide,
        });

        expect(container.querySelector('[data-j-lume-line-group__points]')).toBeNull();
    });

    test('mounts without points (via options)', () => {
        const { container } = renderChart(LumeLineGroup, {
            svg: true,
            props: { ...defaultProps, options: { withPoints: false } },
            provide: defaultProvide,
        });

        expect(container.querySelector('[data-j-lume-line-group__points]')).toBeNull();
    });

    test('mounts with visible points (via options)', () => {
        const { container } = renderChart(LumeLineGroup, {
            svg: true,
            props: { ...defaultProps, options: { withPoints: 'visible' } },
            provide: defaultProvide,
        });

        expect(container.querySelector('[data-j-lume-line-group__points]')).not.toBeNull();

        const points = Array.from(container.querySelectorAll('.lume-point'));
        expect(points.length).toBeGreaterThan(0);

        // When withPoints is "visible", points should be rendered with a radius > 0
        points.forEach(p => {
            expect(Number(p.getAttribute('r'))).toBeGreaterThan(0);
        });
    });

    test('uses per-value colors for lines and points', () => {
        const coloredData = [
            {
                values: [{ value: 1, color: 'yellow' }, { value: 5 }, { value: 8, color: 'red' }],
                color: 'skyblue',
                label: 'Severity',
            },
        ];

        const { container } = renderChart(LumeLineGroup, {
            svg: true,
            props: { ...defaultProps, data: coloredData },
        });

        const lineClasses = Array.from(container.querySelectorAll('.lume-line')).map(l => Array.from(l.classList));
        expect(lineClasses[0]).toContain('lume-stroke--yellow');
        expect(lineClasses[1]).toContain('lume-stroke--skyblue');
        expect(lineClasses[2]).toContain('lume-stroke--red');

        const pointClasses = Array.from(container.querySelectorAll('.lume-point')).map(p => Array.from(p.classList));
        expect(pointClasses[0]).toContain('lume-stroke--yellow');
        expect(pointClasses[1]).toContain('lume-stroke--skyblue');
        expect(pointClasses[2]).toContain('lume-stroke--red');
    });

    describe('Events API', () => {
        it('should dispatch `line-click` if user clicks a line', async () => {
            const { container, emitted } = renderChart(LumeLineGroup, {
                svg: true,
                props: defaultProps,
            });

            const lines = container.querySelectorAll('.lume-line');

            await fireEvent.click(lines[0]);
            await fireEvent.click(lines[2]);

            expect(emitted()).toHaveProperty('line-click');
            expect(emitted()['line-click']).toHaveLength(2);
            expect(emitted()['line-click'][0][0].index).toBe(0);
            expect(emitted()['line-click'][1][0].index).toBe(2);
        });

        it('should dispatch `point-click` if user clicks a point', async () => {
            const { container, emitted } = renderChart(LumeLineGroup, {
                svg: true,
                props: defaultProps,
            });

            const points = container.querySelectorAll('.lume-point');

            await fireEvent.click(points[0]);
            await fireEvent.click(points[2]);

            expect(emitted()).toHaveProperty('point-click');
            expect(emitted()['point-click']).toHaveLength(2);
            expect(emitted()['point-click'][0][0].index).toBe(0);
            expect(emitted()['point-click'][1][0].index).toBe(2);
        });
    });
});
