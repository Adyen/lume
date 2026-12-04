import { describe, expect, it, test } from 'vitest';
import { fireEvent } from '@testing-library/vue';

import LumeLegend from './lume-chart-legend.vue';

import { renderChart } from '@test/unit/render-chart';
import { generateData } from '@test/unit/mock-data';

describe('LumeChartLegend', () => {
    test('should render a symbol for each dataset when data is provided', () => {
        const numberOfSets = 3;
        const data = generateData(numberOfSets, 7, 1000, false, false, true);
        const { container } = renderChart(LumeLegend, { props: { data } });

        expect(container.firstElementChild).not.toBeNull();
        expect(container.querySelectorAll('[data-j-chart-legend__symbol]')).toHaveLength(numberOfSets);
    });

    test('should reject data when color is missing', () => {
        const data = generateData(1, 7, 1000, false, false, false);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        expect((LumeLegend as any).props.data.validator(data)).toBe(false);
    });

    describe('Events API', () => {
        it('should emit click with item details when user clicks a legend item', async () => {
            const data = generateData(3, 7, 1000, false, false, true);
            const { container, emitted } = renderChart(LumeLegend, { props: { data } });

            const items = container.querySelectorAll('[data-j-chart-legend__symbol-wrapper=""]');

            await fireEvent.click(items[0]);
            await fireEvent.click(items[2]);

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(2);

            const eventPayload = emitted().click[0][0];

            expect(eventPayload).toHaveProperty('index');
            expect(eventPayload).toHaveProperty('dataset');
            expect(eventPayload).toHaveProperty('event');
        });

        it('should emit mouseenter with item details when pointer enters a legend item', async () => {
            const data = generateData(3, 7, 1000, false, false, true);
            const { container, emitted } = renderChart(LumeLegend, { props: { data } });

            const items = container.querySelectorAll('[data-j-chart-legend__symbol-wrapper=""]');

            await fireEvent.mouseEnter(items[0]);
            await fireEvent.mouseEnter(items[2]);

            expect(emitted()).toHaveProperty('mouseenter');
            expect(emitted().mouseenter).toHaveLength(2);

            const eventPayload = emitted().mouseenter[0][0];

            expect(eventPayload).toHaveProperty('index');
            expect(eventPayload).toHaveProperty('dataset');
            expect(eventPayload).toHaveProperty('event');
        });

        it('should emit mouseleave when pointer leaves the legend', async () => {
            const data = generateData(3, 7, 1000, false, false, true);
            const { container, emitted } = renderChart(LumeLegend, { props: { data } });

            await fireEvent.mouseLeave(container.firstElementChild);

            expect(emitted()).toHaveProperty('mouseleave');
            expect(emitted().mouseleave).toHaveLength(1);
        });
    });
});
