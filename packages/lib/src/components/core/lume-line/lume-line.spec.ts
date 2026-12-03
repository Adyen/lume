import { fireEvent } from '@testing-library/vue';

import LumeLine from './lume-line.vue';

import { getLinePathDefinition } from '@/composables/line-values';

import { renderChart } from '@test/unit/render-chart';
import { data, xScale, yScale } from '@test/unit/mock-data';

const pathDefinition = getLinePathDefinition(1, [data[0].values[0].value, data[0].values[1].value], xScale, yScale);

const props = { pathDefinition: pathDefinition.value, xScale };

describe('lume-line.vue', () => {
    test('mounts component', () => {
        const { container } = renderChart(LumeLine, { svg: true, props });

        const el = container.querySelector('[data-j-line]');
        expect(el).not.toBeNull();
        expect(el.classList.contains('lume-line--dashed')).toBe(false);
    });

    test('mounts component and sets dashed line to true', () => {
        const { container } = renderChart(LumeLine, {
            svg: true,
            props: { ...props, dashed: true },
        });

        const el = container.querySelector('[data-j-line]');
        expect(el.classList.contains('lume-line--dashed')).toBe(true);
        expect(el.classList.contains('lume-stroke--skyblue')).toBe(true);
    });

    test('mounts component with custom color', () => {
        const color = '02';
        const { container } = renderChart(LumeLine, {
            svg: true,
            props: { ...props, color },
        });

        const el = container.querySelector('[data-j-line]');
        expect(el.classList.contains(`lume-stroke--${color}`)).toBe(true);
    });

    describe('Events API', () => {
        it('should dispatch `click` if user clicks a line', async () => {
            const { container, emitted } = renderChart(LumeLine, { svg: true, props });

            await fireEvent.click(container.querySelector('path.lume-line'));

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(1);
        });
    });
});
