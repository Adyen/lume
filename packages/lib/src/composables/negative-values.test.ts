import { nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { scaleLinear } from 'd3';

import { checkNegativeValues, useNegativeValues } from './negative-values';

import { containerSize, data, xScale, yScale } from '@test/unit/mock-data';

import { type Scale } from '@/composables/scales';
import type { Orientation } from '@/types/utils';
import type { InternalData } from '@/types/dataset';

export const yScaleWithNegativeValues: Scale = scaleLinear<number>()
    .domain([-100, 100])
    .range([0, containerSize.height]);

const getMixin = (orientation: Orientation, useNegative = false) => {
    let mixin = null;
    mount({
        template: '<div></div>',
        setup() {
            mixin = useNegativeValues(
                containerSize,
                ref(xScale),
                ref(useNegative ? yScaleWithNegativeValues : yScale),
                ref(orientation)
            );
            return mixin;
        },
    });

    return mixin;
};

describe('negative-values.ts', () => {
    test('should detect negative values when the dataset contains them', () => {
        const negativeData = data.map(({ values }) => ({
            values: values.map(({ value }) => ({ value: -1 * Math.abs(value) })),
        }));
        const { hasNegativeValues } = checkNegativeValues(ref(negativeData as InternalData));

        expect(hasNegativeValues.value).toEqual(true);
    });

    test('should report no negative values when all values are positive', () => {
        const positiveData = data.map(({ values }) => ({
            values: values.map(({ value }) => ({ value: Math.abs(value) })),
        }));
        const { hasNegativeValues } = checkNegativeValues(ref(positiveData as InternalData));

        expect(hasNegativeValues.value).toEqual(false);
    });

    describe('with vertical orientation', () => {
        const orientation: Orientation = 'vertical';
        test('should cover the container when orientation is vertical and values are positive', () => {
            const mixin = getMixin(orientation);

            expect(mixin).toBeTruthy();
            expect(mixin).toHaveProperty('negativeBarAttributes');
            expect(mixin.negativeBarAttributes).toHaveProperty('value');
            expect(mixin.negativeBarAttributes.value).toHaveProperty('width');
            expect(mixin.negativeBarAttributes.value.width).toEqual(containerSize.width);
            expect(mixin.negativeBarAttributes.value).toHaveProperty('height');
            expect(mixin.negativeBarAttributes.value.height).toEqual(containerSize.height);
            expect(mixin.negativeBarAttributes.value).toHaveProperty('transform');
            expect(mixin.negativeBarAttributes.value.transform).toEqual('translate(0, 0)');
        });

        test('should cover the lower half when orientation is vertical and values are negative', async () => {
            const mixin = getMixin(orientation, true);

            await nextTick();

            expect(mixin.negativeBarAttributes.value.width).toEqual(containerSize.width);
            expect(mixin.negativeBarAttributes.value.height).toEqual(containerSize.height / 2);
            expect(mixin.negativeBarAttributes.value.transform).toEqual(`translate(0, ${containerSize.height / 2})`);
        });
    });

    describe('with horizontal orientation', () => {
        const orientation: Orientation = 'horizontal';
        test('should return zero bar width when orientation is horizontal and values are positive', () => {
            const mixin = getMixin(orientation);

            expect(mixin).toBeTruthy();
            expect(mixin).toHaveProperty('negativeBarAttributes');
            expect(mixin.negativeBarAttributes).toHaveProperty('value');
            expect(mixin.negativeBarAttributes.value).toHaveProperty('width');
            expect(mixin.negativeBarAttributes.value.width).toEqual(0);
            expect(mixin.negativeBarAttributes.value).toHaveProperty('height');
            expect(mixin.negativeBarAttributes.value.height).toEqual(containerSize.height);
            expect(mixin.negativeBarAttributes.value).toHaveProperty('transform');
            expect(mixin.negativeBarAttributes.value.transform).toEqual('translate(0, 0)');
        });

        test('should retain zero bar width when orientation is horizontal and values are negative', async () => {
            const mixin = getMixin(orientation, true);

            await nextTick();

            expect(mixin.negativeBarAttributes.value.width).toEqual(0);
            expect(mixin.negativeBarAttributes.value.height).toEqual(containerSize.height);
            expect(mixin.negativeBarAttributes.value.transform).toEqual(`translate(0, 0)`);
        });
    });
});
