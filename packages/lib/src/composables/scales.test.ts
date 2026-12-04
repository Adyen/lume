import { ref } from 'vue';
import { mount } from '@vue/test-utils';

import { getPaddedScale, getXByIndex, isScale, useBaseScales, withScales } from './scales';

import { containerSize, data, labels } from '@test/unit/mock-data';

import { PADDING_HORIZONTAL, PADDING_VERTICAL } from '@/utils/constants';
import type { ChartOptions } from '@/types/options';
import type { Orientation } from '@/types/utils';

const aboveZeroDataSet = [{ values: [{ value: 10 }, { value: 20 }, { value: 30 }, { value: 40 }] }];
const flatData = data.reduce(
    (acc, { values }) => [...acc, ...values.reduce((acc2, { value }) => [...acc2, value], [])],
    []
);
const min = Math.min(...flatData);
const max = Math.max(...flatData);

const getMixin = (inputData, orientation: Orientation = 'horizontal', options: ChartOptions = {}) => {
    let mixin = null;

    mount({
        template: '<div></div>',
        setup() {
            mixin = useBaseScales(ref(inputData), ref(labels), containerSize, ref(orientation), ref(options));
            return mixin;
        },
    });

    return mixin;
};

describe('scales.ts', () => {
    describe('getMixin', () => {
        test('should return value and label scales when orientation is horizontal', () => {
            const mixin = getMixin(data);

            expect(mixin).toBeTruthy();
            expect(mixin).toHaveProperty('xScale');
            expect(mixin.xScale.value?.domain()).toEqual([min, max]);
            expect(mixin.xScale.value?.range()).toEqual([0, containerSize.width]);
            expect(mixin).toHaveProperty('yScale');
            expect(mixin.yScale.value?.domain()).toEqual(labels.map((_, i) => i));
            expect(mixin.yScale.value?.labels).toEqual(labels);
            expect(mixin.yScale.value?.range()).toEqual([0, containerSize.height]);
        });

        test('should swap value and label scales when orientation is vertical', () => {
            const mixin = getMixin(data, 'vertical');

            expect(mixin).toBeTruthy();
            expect(mixin).toHaveProperty('xScale');
            expect(mixin.yScale.value?.domain()).toEqual([max, min]);
            expect(mixin.yScale.value?.range()).toEqual([0, containerSize.height]);
            expect(mixin).toHaveProperty('yScale');
            expect(mixin.xScale.value?.domain()).toEqual(labels.map((_, i) => i));
            expect(mixin.xScale.value?.labels).toEqual(labels);
            expect(mixin.xScale.value?.range()).toEqual([0, containerSize.width]);
        });

        test('should start at the lowest value when startOnZero is false', () => {
            const mixin = getMixin(aboveZeroDataSet, 'horizontal', {
                startOnZero: false,
            });

            expect(mixin.xScale.value.domain()[0]).toEqual(
                Math.min(...aboveZeroDataSet[0].values.map(({ value }) => value))
            );
        });

        test('should start at zero when startOnZero is true', () => {
            const mixin = getMixin(aboveZeroDataSet, 'horizontal', {
                startOnZero: true,
            });

            expect(mixin.xScale.value.domain()[0]).toEqual(0);
        });

        test('should return null when no values are specified', () => {
            const { xScale } = getMixin([], 'horizontal', {
                startOnZero: false,
            });

            expect(xScale.value).toEqual(null);
        });
    });

    describe('withScales', () => {
        test('should default scales to null when mounting with scale props', () => {
            const wrapper = mount({
                template: '<div></div>',
                props: {
                    ...withScales(),
                },
            });

            expect(wrapper.vm.$props).toEqual({ xScale: null, yScale: null });
        });
    });

    describe('isScale', () => {
        test('should return true when the argument is a scale', () => {
            const { xScale, yScale } = getMixin(data);

            expect(isScale(xScale.value)).toBe(true);
            expect(isScale(yScale.value)).toBe(true);
        });

        test('should return false when the argument is null', () => {
            expect(isScale(null)).toBe(false);
        });
    });

    describe('getXByIndex', () => {
        test('should return the x coordinate when given an index for linear or band scales', () => {
            const index = 1;
            const { xScale, yScale } = getMixin(data);

            expect(getXByIndex(xScale.value, index)).toEqual(xScale.value(index));
            expect(getXByIndex(yScale.value, index)).toEqual(
                yScale.value.bandwidth() / 2 + yScale.value(yScale.value.domain()[index])
            );
        });
    });

    describe('getPaddedScale', () => {
        test('should apply horizontal padding when orientation is horizontal', () => {
            const { yScale } = getMixin(data);

            const paddedScale = getPaddedScale(yScale.value, 'horizontal');
            expect(paddedScale.paddingInner()).toEqual(PADDING_HORIZONTAL);
            expect(paddedScale.paddingOuter()).toEqual(PADDING_HORIZONTAL);
        });

        test('should apply vertical padding when orientation is vertical', () => {
            const { yScale } = getMixin(data);

            const paddedScale = getPaddedScale(yScale.value, 'vertical');
            expect(paddedScale.paddingInner()).toEqual(PADDING_VERTICAL);
            expect(paddedScale.paddingOuter()).toEqual(PADDING_VERTICAL);
        });

        test('should apply custom inner and outer padding when padding is provided', () => {
            const { yScale } = getMixin(data);

            const paddedScale = getPaddedScale(yScale.value, 'horizontal', {
                padding: 1,
            });

            expect(paddedScale.paddingInner()).toEqual(1);
            expect(paddedScale.paddingOuter()).toEqual(1);
        });

        test('should override inner padding when paddingInner is provided', () => {
            const { yScale } = getMixin(data);

            const paddedScale = getPaddedScale(yScale.value, 'vertical', {
                paddingInner: 1,
            });

            expect(paddedScale.paddingInner()).toEqual(1);
            expect(paddedScale.paddingOuter()).toEqual(PADDING_VERTICAL);
        });

        test('should override outer padding when paddingOuter is provided', () => {
            const { yScale } = getMixin(data);

            const paddedScale = getPaddedScale(yScale.value, 'vertical', {
                paddingOuter: 1,
            });

            expect(paddedScale.paddingInner()).toEqual(PADDING_VERTICAL);
            expect(paddedScale.paddingOuter()).toEqual(1);
        });

        test('should start at zero when values are null or negative and startOnZero is enabled', () => {
            const emptyMixin = getMixin([{ values: [{ value: null }] }], 'vertical');
            expect(emptyMixin.yScale.value.domain()).toEqual([0, 0]);

            const negativeMixin = getMixin([{ values: [{ value: -50 }, { value: -10 }] }], 'vertical', {
                startOnZero: true,
            });
            expect(negativeMixin.yScale.value.domain()[0]).toBe(0);
        });
    });
});
