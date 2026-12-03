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

describe('tooltip.vue', () => {
    test('mounts component and sets prop values', () => {
        const { container } = renderChart(LumeTooltip, { props: defaultProps });

        const el = container.querySelector('[data-j-tooltip]');
        expect(el).not.toBeNull();
        expect(el.querySelector('[data-j-tooltip__title]')).toBeNull();
    });

    test('mounts component and sets custom title prop', () => {
        const { container } = renderChart(LumeTooltip, { props: { title, ...defaultProps } });

        const el = container.querySelector('[data-j-tooltip__title]');
        expect(el).not.toBeNull();
        expect(el.textContent.trim()).toEqual(title);
    });

    test('mounts component and shows list of items', () => {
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
        test('mount component with summary item from items array', () => {
            const { container } = renderChart(LumeTooltip, {
                props: {
                    ...defaultProps,
                    items: [{ ...item1, isSummary: true }, item1],
                },
            });

            expect(container.querySelector('[data-j-tooltip__summary-item]')).not.toBeNull();
        });

        test('mount component with summary item from options', () => {
            const { container } = renderChart(LumeTooltip, {
                props: {
                    ...defaultProps,
                    options: { summary: 'test summary' },
                },
            });

            expect(container.querySelector('[data-j-tooltip__summary-item]')).not.toBeNull();
        });

        test('mount component with summary item from property', () => {
            const { container } = renderChart(LumeTooltip, {
                props: {
                    ...defaultProps,
                    summary: 'test summary',
                },
            });

            expect(container.querySelector('[data-j-tooltip__summary-item]')).not.toBeNull();
        });

        test('mounts component with inverse tooltip items', () => {
            const { container } = renderChart(LumeTooltip, {
                props: { ...defaultProps, inverse: true },
            });

            const items = container.querySelectorAll('.lume-tooltip__item');
            const label = items[0].querySelector('[data-j-tooltip__item__label]').textContent.trim();
            const value = items[0].querySelector('[data-j-tooltip__item__value]').textContent.trim();

            expect(label + value).toBe(item2.label + item2.value);
        });

        describe('should format title according to options', () => {
            it('should format title with format string', () => {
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

            it('should format title with to function', () => {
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
        it('should dispatch `opened` when tooltip is initially displayed', () => {
            const { emitted } = renderChart(LumeTooltip, { props: defaultProps });

            expect(emitted()).toHaveProperty('opened');
            expect(emitted().opened).toHaveLength(1);
        });

        it('should dispatch `moved` when tooltip `targetElement` changes', async () => {
            const { emitted, updateProps } = renderChart(LumeTooltip, { props: defaultProps });

            await updateProps({ targetElement: document.createElement('div') });

            expect(emitted()).toHaveProperty('moved');
            expect(emitted().moved).toHaveLength(1);
        });

        it('should dispatch `closed` when tooltip is destroyed', () => {
            const { emitted, unmount } = renderChart(LumeTooltip, { props: defaultProps });

            unmount();

            expect(emitted()).toHaveProperty('closed');
            expect(emitted().closed).toHaveLength(1);
        });

        it('should dispatch `tooltip-mouseenter` when cursor enters nd `tooltip-mouseleave` when cursor leaves the tooltip', async () => {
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
