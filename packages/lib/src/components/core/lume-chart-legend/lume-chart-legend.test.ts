import { describe, expect, it, test } from 'vitest';
import { fireEvent } from '@testing-library/vue';

import LumeLegend from './lume-chart-legend.vue';

import { renderChart } from '@test/unit/render-chart';
import { generateData } from '@test/unit/mock-data';

describe('LumeChartLegend', () => {
    test('should render a symbol for each dataset when data is provided', () => {
        const numberOfSets = 3;
        const data = generateData(numberOfSets, 7, 1000, false, false, true);
        const { container, getAllByRole, getByRole } = renderChart(LumeLegend, { props: { data } });

        const list = getByRole('list', { name: 'Chart legend' });
        const buttons = getAllByRole('button');
        const symbols = container.querySelectorAll('[data-j-chart-legend__symbol]');

        expect(list.tagName).toBe('UL');
        expect(buttons).toHaveLength(numberOfSets);
        expect(symbols).toHaveLength(numberOfSets);
        buttons.forEach(button => {
            expect(button.getAttribute('type')).toBe('button');
        });
        symbols.forEach(symbol => {
            expect(symbol.getAttribute('aria-hidden')).toBe('true');
        });
    });

    test('should apply custom aria-label when ariaLabel prop is provided', () => {
        const data = generateData(2, 7, 1000, false, false, true);
        const { getByRole } = renderChart(LumeLegend, {
            props: { data, ariaLabel: 'Revenue legend' },
        });

        expect(getByRole('list', { name: 'Revenue legend' })).not.toBeNull();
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
