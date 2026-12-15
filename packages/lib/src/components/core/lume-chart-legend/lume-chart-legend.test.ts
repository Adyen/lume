import { describe, expect, it, test, vi } from 'vitest';
import { fireEvent } from '@testing-library/vue';

import { useListeners } from '@/composables/events';

import LumeLegend from './lume-chart-legend.vue';

import { renderChart } from '@test/unit/render-chart';
import { generateData } from '@test/unit/mock-data';

describe('LumeChartLegend', () => {
    test('should render non-interactive list items by default when no click listener is attached', () => {
        const numberOfSets = 3;
        const data = generateData(numberOfSets, 7, 1000, false, false, true);
        const { container, getAllByRole, getByRole, queryAllByRole } = renderChart(LumeLegend, { props: { data } });

        const list = getByRole('list', { name: 'Chart legend' });
        const listItems = getAllByRole('listitem');
        const symbols = container.querySelectorAll('[data-j-chart-legend__symbol]');
        const wrappers = container.querySelectorAll('[data-j-chart-legend__symbol-wrapper]');

        expect(list.tagName).toBe('UL');
        expect(listItems).toHaveLength(numberOfSets);
        expect(queryAllByRole('button')).toHaveLength(0);
        expect(symbols).toHaveLength(numberOfSets);
        wrappers.forEach(item => {
            expect(item.tagName).toBe('SPAN');
            expect(item.getAttribute('type')).toBeNull();
        });
        symbols.forEach(symbol => {
            expect(symbol.getAttribute('aria-hidden')).toBe('true');
        });
    });

    test('should render native buttons when a click listener is attached', async () => {
        const numberOfSets = 3;
        const data = generateData(numberOfSets, 7, 1000, false, false, true);
        const onClick = vi.fn();

        const Wrapper = {
            components: { LumeLegend },
            props: ['data', 'onClick'],
            template: '<lume-legend :data="data" @click="onClick" />',
        };

        const { getAllByRole } = renderChart(Wrapper, {
            props: { data, onClick },
        });

        const buttons = getAllByRole('button');

        expect(buttons).toHaveLength(numberOfSets);
        buttons.forEach(button => {
            expect(button.getAttribute('type')).toBe('button');
        });

        await fireEvent.click(buttons[1]);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    test('should render native buttons when a modified click listener is attached', () => {
        const data = generateData(2, 7, 1000, false, false, true);
        const onClick = vi.fn();

        const Wrapper = {
            components: { LumeLegend },
            props: ['data', 'onClick'],
            template: '<lume-legend :data="data" @click.once="onClick" />',
        };

        const { getAllByRole } = renderChart(Wrapper, {
            props: { data, onClick },
        });

        expect(getAllByRole('button')).toHaveLength(2);
    });

    test('should return an empty listener map when useListeners is called outside setup', () => {
        expect(useListeners()).toEqual({});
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
