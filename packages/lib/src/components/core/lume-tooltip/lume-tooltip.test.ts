import { fireEvent } from '@testing-library/vue';

import LumeTooltip from './lume-tooltip.vue';

import { renderChart } from '@test/unit/render-chart';

const title = 'My title';
const mockElement = document.createElement('div');
const item1 = {
    type: 'my-type',
    color: '02',
    label: 'my-label',
    value: 'my-value',
};
const item2 = {
    type: 'my-type-2',
    color: '03',
    label: 'my-label-2',
    value: 'my-value-2',
};

const defaultProps = {
    opened: true,
    targetElement: mockElement,
    items: [item1, item2],
};

describe('LumeTooltip', () => {
    test('should render without a title when opened and title is omitted', () => {
        const { container } = renderChart(LumeTooltip, { props: defaultProps });

        const el = container.querySelector('[data-j-tooltip]');
        expect(el).not.toBeNull();
        expect(el.querySelector('[data-j-tooltip__title]')).toBeNull();
    });

    test('should display the title when a custom title is provided', () => {
        const { container } = renderChart(LumeTooltip, { props: { title, ...defaultProps } });

        const el = container.querySelector('[data-j-tooltip__title]');
        expect(el).not.toBeNull();
        expect(el.textContent.trim()).toEqual(title);
    });

    test('should display item colors and values when items are provided', () => {
        const { container } = renderChart(LumeTooltip, { props: defaultProps });

        const el = container.querySelector('[data-j-tooltip__item]');
        expect(el).not.toBeNull();
        expect(
            el
                .querySelector('[data-j-tooltip__item__symbol]')
                .classList.contains(`lume-background-color--${item1.color}`)
        ).toBe(true);
        expect(el.querySelector('[data-j-tooltip__item__label]').textContent.trim()).toEqual(item1.label);
        expect(el.querySelector('[data-j-tooltip__item__value]').textContent.trim()).toEqual(item1.value);
    });

    describe('summary item', () => {
        test('should render a summary item when an item is marked as a summary', () => {
            const { container } = renderChart(LumeTooltip, {
                props: {
                    ...defaultProps,
                    items: [{ ...item1, isSummary: true }, item1],
                },
            });

            expect(container.querySelector('[data-j-tooltip__summary-item]')).not.toBeNull();
        });

        test('should render a summary item when options include a summary', () => {
            const { container } = renderChart(LumeTooltip, {
                props: {
                    ...defaultProps,
                    options: { summary: 'test summary' },
                },
            });

            expect(container.querySelector('[data-j-tooltip__summary-item]')).not.toBeNull();
        });

        test('should render a summary item when the summary prop is provided', () => {
            const { container } = renderChart(LumeTooltip, {
                props: {
                    ...defaultProps,
                    summary: 'test summary',
                },
            });

            expect(container.querySelector('[data-j-tooltip__summary-item]')).not.toBeNull();
        });

        test('should reverse item order when inverse is true', () => {
            const { container } = renderChart(LumeTooltip, {
                props: { ...defaultProps, inverse: true },
            });

            const items = container.querySelectorAll('.lume-tooltip__item');
            const label = items[0].querySelector('[data-j-tooltip__item__label]').textContent.trim();
            const value = items[0].querySelector('[data-j-tooltip__item__value]').textContent.trim();

            expect(label + value).toBe(item2.label + item2.value);
        });

        describe('should format title according to options', () => {
            it('should format the title when titleFormat is a format string', () => {
                const { container } = renderChart(LumeTooltip, {
                    props: {
                        title: 1234,
                        items: [item1],
                        opened: true,
                        targetElement: mockElement,
                        options: { titleFormat: '~s' },
                    },
                });

                const titleEl = container.querySelector('[data-j-tooltip__title=""]');

                expect(titleEl.textContent.trim()).toBe('1.234k');
            });

            it('should format the title when titleFormat is a function', () => {
                const { container } = renderChart(LumeTooltip, {
                    props: {
                        title,
                        items: [item1],
                        opened: true,
                        targetElement: mockElement,
                        options: { titleFormat: value => value + '!' },
                    },
                });

                const titleEl = container.querySelector('[data-j-tooltip__title=""]');

                expect(titleEl.textContent.trim()).toBe('My title!');
            });
        });
    });

    describe('Events API', () => {
        it('should emit opened when the tooltip is initially displayed', () => {
            const { emitted } = renderChart(LumeTooltip, { props: defaultProps });

            expect(emitted()).toHaveProperty('opened');
            expect(emitted().opened).toHaveLength(1);
        });

        it('should emit moved when targetElement changes', async () => {
            const { emitted, updateProps } = renderChart(LumeTooltip, { props: defaultProps });

            await updateProps({ targetElement: document.createElement('div') });

            expect(emitted()).toHaveProperty('moved');
            expect(emitted().moved).toHaveLength(1);
        });

        it('should emit closed when the tooltip is destroyed', () => {
            const { emitted, unmount } = renderChart(LumeTooltip, { props: defaultProps });

            unmount();

            expect(emitted()).toHaveProperty('closed');
            expect(emitted().closed).toHaveLength(1);
        });

        it('should emit pointer events when pointer enters and leaves the tooltip', async () => {
            const { container, emitted, updateProps } = renderChart(LumeTooltip, { props: defaultProps });

            await updateProps({ targetElement: document.createElement('div') });

            const el = container.querySelector('[data-j-tooltip]');
            expect(el).not.toBeNull();

            await fireEvent.mouseEnter(el);
            expect(emitted()).toHaveProperty('tooltip-mouseenter');

            await fireEvent.mouseLeave(el);
            expect(emitted()).toHaveProperty('tooltip-mouseleave');
        });
    });
});
