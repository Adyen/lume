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

describe('lume-bar.vue', () => {
    test('mounts component and sets prop values', () => {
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

    test('mounts component and sets custom x and y prop values', () => {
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

    test('mounts component and sets custom width and height prop values', () => {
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

    test('mounts component and sets custom isFaded and animate prop values', () => {
        const { container } = renderChart(LumeBar, {
            svg: true,
            props: { ...defaultProps, isFaded: true, transition: false },
        });

        const el = container.querySelector('[data-j-bar]');
        expect(el.classList.contains(transitionHeightClass)).toBe(false);
        expect(el.classList.contains(fadeClass)).toBe(true);
    });

    test('mounts with negative class when isNegative prop is true', () => {
        const { container } = renderChart(LumeBar, {
            svg: true,
            props: { ...defaultProps, isNegative: true },
        });

        const el = container.querySelector('[data-j-bar]');
        expect(el.classList.contains(negativeClass)).toBe(true);
    });

    test('mounts with transition class when transition prop is valid', async () => {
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
        it('should dispatch `click` if user clicks the bar rectangle', async () => {
            const { container, emitted } = renderChart(LumeBar, { svg: true, props: defaultProps });

            await fireEvent.click(container.querySelector('rect.lume-bar'));

            expect(emitted()).toHaveProperty('click');
            expect(emitted().click).toHaveLength(1);
        });

        it('should dispatch `mouseover` if user mouses over the bar rectangle', async () => {
            const { container, emitted } = renderChart(LumeBar, { svg: true, props: defaultProps });

            await fireEvent.mouseOver(container.querySelector('rect.lume-bar'));

            expect(emitted()).toHaveProperty('mouseover');
            expect(emitted().mouseover).toHaveLength(1);
        });

        it('should dispatch `mouseleave` if user moves mouse away from the bar rectangle', async () => {
            const { container, emitted } = renderChart(LumeBar, { svg: true, props: defaultProps });

            await fireEvent.mouseLeave(container.querySelector('rect.lume-bar'));

            expect(emitted()).toHaveProperty('mouseleave');
            expect(emitted().mouseleave).toHaveLength(1);
        });
    });
});
