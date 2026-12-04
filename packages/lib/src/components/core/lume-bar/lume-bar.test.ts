import { fireEvent } from '@testing-library/vue';

import LumeBar from './lume-bar.vue';

import { renderChart } from '@test/unit/render-chart';

const width = 100;
const height = 100;
const classList = 'my-class';
const transitionWidthClass = 'lume-bar--transition-width';
const transitionHeightClass = 'lume-bar--transition-height';
const negativeClass = 'lume-bar--negative';
const fadeClass = 'lume-fill--faded';

const defaultProps = {
    width,
    height,
    classList,
};

describe('LumeBar', () => {
    test('should render a bar with default coordinates when dimensions are provided', () => {
        const { container } = renderChart(LumeBar, { svg: true, props: defaultProps });

        const el = container.querySelector('[data-j-bar]');
        expect(el).not.toBeNull();
        expect(el.getAttribute('width')).toEqual(width.toString());
        expect(el.getAttribute('height')).toEqual(height.toString());
        expect(el.getAttribute('x')).toEqual('0');
        expect(el.getAttribute('y')).toEqual('0');
        expect(el.classList.contains(classList)).toBe(true);
        expect(el.classList.contains(transitionHeightClass)).toBe(false);
        expect(el.classList.contains(fadeClass)).toBe(false);
    });

    test('should position the bar when custom coordinates are provided', () => {
        const x = 48;
        const y = 52;

        const { container } = renderChart(LumeBar, {
            svg: true,
            props: { ...defaultProps, x, y },
        });

        const el = container.querySelector('[data-j-bar]');
        expect(el.getAttribute('x')).toEqual(x.toString());
        expect(el.getAttribute('y')).toEqual(y.toString());
    });

    test('should round dimensions when fractional width and height are provided', () => {
        const customWidth = 0.7;
        const customHeight = 0.7;

        const { container } = renderChart(LumeBar, {
            svg: true,
            props: { ...defaultProps, width: customWidth, height: customHeight },
        });

        const el = container.querySelector('[data-j-bar]');
        expect(el.getAttribute('width')).toEqual('1');
        expect(el.getAttribute('height')).toEqual('1');
    });

    test('should fade the bar without transitions when isFaded is true and transition is false', () => {
        const { container } = renderChart(LumeBar, {
            svg: true,
            props: { ...defaultProps, isFaded: true, transition: false },
        });

        const el = container.querySelector('[data-j-bar]');
        expect(el.classList.contains(transitionHeightClass)).toBe(false);
        expect(el.classList.contains(fadeClass)).toBe(true);
    });

    test('should apply the negative class when isNegative is true', () => {
        const { container } = renderChart(LumeBar, {
            svg: true,
            props: { ...defaultProps, isNegative: true },
        });

        const el = container.querySelector('[data-j-bar]');
        expect(el.classList.contains(negativeClass)).toBe(true);
    });

    test('should update the transition class when transition changes', async () => {
        const { container, updateProps } = renderChart(LumeBar, {
            svg: true,
            props: { ...defaultProps, transition: 'height' },
        });

        const el = container.querySelector('[data-j-bar]');
        expect(el.classList.contains(transitionHeightClass)).toBe(true);

        await updateProps({ transition: 'width' });

        expect(el.classList.contains(transitionWidthClass)).toBe(true);
    });

    describe('Events API', () => {
        it('should emit click when user clicks the bar', async () => {
            const { container, emitted } = renderChart(LumeBar, { svg: true, props: defaultProps });

            await fireEvent.click(container.querySelector('rect.lume-bar'));

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(1);
        });

        it('should emit mouseover when pointer moves over the bar', async () => {
            const { container, emitted } = renderChart(LumeBar, { svg: true, props: defaultProps });

            await fireEvent.mouseOver(container.querySelector('rect.lume-bar'));

            expect(emitted()).toHaveProperty('mouseover');
            expect(emitted().mouseover).toHaveLength(1);
        });

        it('should emit mouseleave when pointer leaves the bar', async () => {
            const { container, emitted } = renderChart(LumeBar, { svg: true, props: defaultProps });

            await fireEvent.mouseLeave(container.querySelector('rect.lume-bar'));

            expect(emitted()).toHaveProperty('mouseleave');
            expect(emitted().mouseleave).toHaveLength(1);
        });
    });
});
