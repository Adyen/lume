import { ref } from 'vue';
import { mount } from '@vue/test-utils';

import { useTooltip, useTooltipAnchors, useTooltipItems } from './tooltip';

import { data, labels, xScale, yScale } from '@test/unit/mock-data';

import type { Orientation } from '@/types/utils';
import type { InternalData } from '@/types/dataset';

const orientation: Orientation = 'vertical';
const chartType = 'bar';

const getTooltipAnchorsMixin = (anchors, xScaleArg, yScaleArg, labelsArg, orientationArg) => {
    let mixin = null;
    mount({
        template: '<div></div>',
        setup() {
            mixin = useTooltipAnchors(
                anchors,
                ref({}),
                ref(xScaleArg),
                ref(yScaleArg),
                ref(labelsArg),
                ref(orientationArg),
                ref(data as InternalData),
                ref(chartType)
            );
            return mixin;
        },
    });

    return mixin;
};

const getTooltipMixin = () => {
    let mixin = null;
    mount({
        template: '<div></div>',
        setup() {
            mixin = useTooltip();
            return mixin;
        },
    });

    return mixin;
};

describe('tooltip.ts', () => {
    describe('useTooltipAnchors', () => {
        test('should position tooltip anchors when orientation is vertical', () => {
            const expected = { cy: 80, cx: 45.714285714285715 };
            const anchors = ref([]);
            const mixin = getTooltipAnchorsMixin(anchors, xScale, yScale, labels, orientation);
            mixin.updateTooltipAnchorAttributes(data);

            expect(anchors.value[0]).toEqual(expected);
        });

        test('should return tooltip values when a dataset index is provided', () => {
            const { getTooltipItems } = useTooltipItems(ref(data));

            expect(getTooltipItems.value(0)[0]).toHaveProperty('value');
            expect(getTooltipItems.value(0)[0].value).toEqual(10);
        });

        test('should position tooltip anchors when orientation is horizontal', () => {
            const expected = { cy: 45.714285714285715, cx: 80 };
            const anchors = ref([]);
            const mixin = getTooltipAnchorsMixin(anchors, yScale, xScale, labels, 'horizontal');
            mixin.updateTooltipAnchorAttributes(data);

            expect(anchors.value[0]).toEqual(expected);
        });
    });

    describe('useTooltip', () => {
        test('should initialize a closed tooltip when created', () => {
            const mixin = getTooltipMixin();

            expect(mixin.tooltipConfig).toEqual({
                opened: false,
                targetElement: null,
            });
        });

        test('should open and close the tooltip when showTooltip and hideTooltip are called', () => {
            const mixin = getTooltipMixin();
            const el = document.createElement('div');

            mixin.showTooltip(el);
            expect(mixin.tooltipConfig).toEqual({ opened: true, targetElement: el });
            mixin.hideTooltip();
            expect(mixin.tooltipConfig).toEqual({
                opened: false,
                targetElement: null,
            });
        });
    });
});
