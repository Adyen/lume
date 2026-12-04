import { computed, ref } from 'vue';
import { scaleLinear } from 'd3';
import { mount } from '@vue/test-utils';

import { useLineNullValues } from './line-null-values';

import { data } from '@test/unit/mock-data';

const getMixin = (localData, yScale?) => {
    let mixin = null;
    mount({
        template: '<div></div>',
        setup() {
            mixin = useLineNullValues(
                computed(() => localData),
                yScale ? ref(yScale) : undefined
            );
            return mixin;
        },
    });

    return mixin;
};

describe('line-null-values.ts', () => {
    test('should preserve values and use solid lines when no values are null', () => {
        const mixin = getMixin(data);

        expect(mixin).toHaveProperty('computedLineData');
        expect(mixin.computedLineData.value[0]).toHaveProperty('isDashed');
        expect(data[0].values.every((_, index) => mixin.computedLineData.value[0].isDashed(index) === false)).toEqual(
            true
        );
        expect(mixin.computedLineData.value[0]).toHaveProperty('values');
        expect(mixin.computedLineData.value[0].values).toEqual(data[0].values);
    });

    test('should interpolate and label missing values when some values are null', () => {
        const mutatedIndex = 1;
        const dataWithNullValues = JSON.parse(JSON.stringify(data));
        const lastIndex = dataWithNullValues[0].values.length - 1;

        dataWithNullValues[0].values[mutatedIndex].value = null;
        dataWithNullValues[0].values[lastIndex].value = null;
        const mixin = getMixin(dataWithNullValues);

        expect(mixin.computedLineData.value[0].isDashed(mutatedIndex)).toEqual(true);
        expect(mixin.computedLineData.value[0]).toHaveProperty('values');
        expect(mixin.computedLineData.value[0].values[mutatedIndex]).toHaveProperty('label');
        expect(mixin.computedLineData.value[0].values[mutatedIndex].label).toEqual('No data');
        expect(mixin.computedLineData.value[0].values[lastIndex].label).toEqual('No data');

        const prevValue = mixin.computedLineData.value[0].values[mutatedIndex - 1].value;
        const nextValue = mixin.computedLineData.value[0].values[mutatedIndex + 1].value;
        const expectedInterpolatedValue = (prevValue + nextValue) / 2;
        expect(mixin.computedLineData.value[0].values[mutatedIndex].value).toEqual(expectedInterpolatedValue);
    });

    test('should interpolate descending gaps when leading and consecutive null values exist', () => {
        const localData = [
            {
                values: [{ value: null }, { value: 500 }, { value: null }, { value: null }, { value: 200 }],
                label: 'descending',
            },
        ];
        const yScale = scaleLinear().domain([1000, 50]).range([0, 100]);
        const mixin = getMixin(localData, yScale);
        const values = mixin.computedLineData.value[0].values;

        // Leading null falls back to yScale domain[1] (50)
        expect(values[0].value).toBe(50);
        expect(values[0].isNull).toBe(true);

        // Consecutive descending nulls interpolate linearly between 500 and 200
        expect(values[2].value).toBe(400);
        expect(values[3].value).toBe(300);
        expect(mixin.computedLineData.value[0].isDashed(2)).toBe(true);
        expect(mixin.computedLineData.value[0].isDashed(3)).toBe(true);
        expect(mixin.computedLineData.value[0].isDashed(4)).toBe(true);
    });

    test('should default leading null to 0 when yScale is not provided', () => {
        const localData = [{ values: [null, { value: 100 }], label: 'leading-null' }];
        const mixin = getMixin(localData);

        expect(mixin.computedLineData.value[0].values[0].value).toBe(0);
    });
});
