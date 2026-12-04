import { nextTick } from 'vue';
import { fireEvent } from '@testing-library/vue';

import { useResizeObserver } from './resize';

import { renderChart } from '@test/unit/render-chart';
import { useCustomResizeObserver } from '@test/unit/reusable.test';

const newDimensions = {
    dimensions: {
        width: 123,
        height: 234,
    },
};

const getResizeMixin = (children: string) => {
    let mixin = null;
    const renderResult = renderChart({
        setup() {
            mixin = useResizeObserver();
            return mixin;
        },
        template: `<div>${children}</div>`,
    });

    return { ...renderResult, mixin };
};

describe('resize.ts', () => {
    const spy = useCustomResizeObserver(newDimensions.dimensions);

    test('should observe the element and update resize state when the element resizes', async () => {
        const { container, mixin } = getResizeMixin('<div ref="resizeRef" data-j-resize-root></div>');

        const el = container.querySelector('[data-j-resize-root]');
        // NOTE: We need to trigger the element resize, not the window
        await fireEvent(el, new Event('resize'));
        await nextTick();

        expect(mixin.resizeRef.value).toEqual(el);
        expect(mixin.resizeState).toEqual(newDimensions);
        expect(spy).toHaveBeenCalledWith('observe');
        expect(spy).not.toHaveBeenCalledWith('unobserve');
    });

    test('should unobserve the element when the component is unmounted', () => {
        const { unmount } = getResizeMixin('<div ref="resizeRef" data-j-resize-root></div>');

        unmount();
        expect(spy).toHaveBeenCalledWith('unobserve');
    });

    test('should update dimensions when the element emits a resize event', () => {
        const { mixin } = getResizeMixin('<div ref="resizeRef" data-j-resize-root></div>');
        expect(mixin.resizeState.dimensions).not.toEqual({
            width: 123,
            height: 234,
        });
        mixin.resizeRef.value.dispatchEvent(new Event('resize'));
        expect(mixin.resizeState.dimensions).toEqual({ width: 123, height: 234 });
    });
});
