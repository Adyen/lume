import { ref } from 'vue';
import { scaleBand, scaleLinear } from 'd3';

import {
    excludeGroups,
    flatValues,
    getEmptyArrayFromData,
    getHighestValue,
    getScaleStep,
    isBandScale,
    isDatasetValueObject,
    isObject,
    mergeDeep,
    singleDatasetValidator,
} from './helpers';
import { computeColor, getDataTypeClass } from './colors';
import { error, Errors } from './errors';
import { warn as logWarning, Warnings } from './warnings';

import { ColorPalette, type InternalData } from '@/types/dataset';
import { Colors, DivergentColors, LegacyColors } from '@/types/utils';

describe('helpers.ts', () => {
    test('should merge objects deeply when source and target objects are provided', () => {
        const source = { name: 'source' };
        const target = {
            level: 'root',
            children: [
                {
                    level: 'first',
                    value: [5, 6, 7],
                    children: [{ level: 'second', value: [8, 9, 10] }],
                },
            ],
        };
        const expectedMerger = {
            name: 'source',
            level: 'root',
            children: [
                {
                    level: 'first',
                    value: [5, 6, 7],
                    children: [{ level: 'second', value: [8, 9, 10] }],
                },
            ],
        };
        const merger = mergeDeep(source, target);

        expect(merger).toEqual(expectedMerger);
    });

    describe('flatValues', () => {
        test('should return empty array when dataset is null', () => {
            expect(flatValues(null)).toEqual([]);
        });

        test('should flatten values when multiple datasets are provided', () => {
            const dataset = [{ values: [{ value: 1 }, { value: 2 }] }, { values: [{ value: 3 }, { value: 4 }] }];
            const flattened = flatValues(dataset as InternalData);

            expect(flattened).toEqual([1, 2, 3, 4]);
        });
    });

    describe('getEmptyArrayFromData', () => {
        test('should throw an error when data is null', () => {
            const t = () => getEmptyArrayFromData(null);

            expect(t).toThrow('No empty array can be created from specified data value');
        });

        test('should return empty array when data is empty', () => {
            const emptyArrayFromData = getEmptyArrayFromData([]);

            expect(emptyArrayFromData).toEqual([]);
        });

        test('should match the first dataset length when creating an empty array from data', () => {
            const arr = [
                { values: [{ value: 1 }, { value: 2 }, { value: 3 }] },
                { values: [{ value: 4 }, { value: 5 }] },
            ];
            const emptyArray = getEmptyArrayFromData(arr);

            expect(emptyArray.length).toBe(arr[0].values.length);
            expect(emptyArray.every(record => !record)).toBe(true);
        });

        test('should match the first dataset length when data is wrapped in a ref', () => {
            const arr = [
                { values: [{ value: 1 }, { value: 2 }, { value: 3 }] },
                { values: [{ value: 4 }, { value: 5 }] },
            ];
            const arrWrappedInRef = ref(arr);
            const emptyArray = getEmptyArrayFromData(arrWrappedInRef);

            expect(emptyArray.length).toBe(arr[0].values.length);
            expect(emptyArray.every(record => !record)).toBe(true);
        });
    });

    describe('getHighestValue', () => {
        test('should throw an error when data is null', () => {
            const t = () => getHighestValue(null, 0);

            expect(t).toThrow('Data is not a valid array');
        });

        test('should throw an error when data is empty', () => {
            const t = () => getHighestValue([], 0);

            expect(t).toThrow('Cannot get highest value from empty array');
        });

        test('should warn when the index exceeds all dataset lengths', () => {
            const warn = vi.spyOn(console, 'warn');
            const dataset = [{ values: [{ value: 1 }, { value: 2 }] }, { values: [{ value: 3 }, { value: 4 }] }];
            getHighestValue(dataset as InternalData, 2);
            expect(warn).toBeCalledWith('[lume] Warning: Index exceeds length of all of the datasets');
            warn.mockReset();
        });

        test('should return the highest value when an index exists in multiple datasets', () => {
            const dataset = [{ values: [{ value: 10 }, { value: 20 }] }, { values: [{ value: 15 }, { value: 5 }] }];
            const highestValue = getHighestValue(dataset as InternalData, 1);

            expect(highestValue).toBe(20);
        });
    });

    describe('getScaleStep', () => {
        const maxVal = 1000;
        const width = 640;
        const labels = 'ABCDEFG'.split('');
        test('should return the range to domain ratio when the scale is linear', () => {
            const scale = scaleLinear().range([0, maxVal]).domain([0, width]);

            expect(getScaleStep(scale)).toEqual(maxVal / width);
        });

        test('should return the range divided by label count when the scale is a band scale', () => {
            const scale = scaleBand().range([0, maxVal]).domain(labels);

            expect(getScaleStep(scale)).toEqual(maxVal / labels.length);
        });
    });

    describe('isBandScale', () => {
        test('should return false when the value is not a band scale', () => {
            expect(isBandScale(null)).toBe(false);
        });

        test('should return true when the value is a band scale', () => {
            const scale = scaleBand();
            expect(isBandScale(scale)).toBe(true);
        });
    });

    describe('isDatasetValueObject', () => {
        test('should return false when the value is null', () => {
            expect(isDatasetValueObject(null)).toBe(false);
        });

        test('should return false when the object has no value property', () => {
            expect(isDatasetValueObject({})).toBe(false);
        });

        test('should return true when the object has a value property', () => {
            expect(isDatasetValueObject({ value: 1 })).toBe(true);
        });
    });

    describe('singleDatasetValidator', () => {
        test('should return true when the dataset array contains one item', () => {
            const dataset = [{ values: [] }];

            expect(singleDatasetValidator(dataset)).toBe(true);
        });

        test('should return false when the dataset array contains multiple items', () => {
            const dataset = [{ values: [] }, { values: [] }];

            expect(singleDatasetValidator(dataset)).toBe(false);
        });
    });

    describe('isObject', () => {
        test('should return false when the value is null', () => {
            expect(isObject(null)).toBe(false);
        });

        test('should return false when the value is a number', () => {
            expect(isObject(1)).toBe(false);
        });

        test('should return false when the value is an array', () => {
            const arr = [];

            expect(isObject(arr)).toBe(false);
        });

        test('should return true when the value is a plain object', () => {
            const obj = {};

            expect(isObject(obj)).toBe(true);
        });
    });

    describe('excludeGroups', () => {
        test('should preserve other slots when excluding the groups slot', () => {
            expect(excludeGroups({ groups: () => null, legend: () => null })).toEqual({
                legend: expect.any(Function),
            });
        });
    });

    describe('colors.ts', () => {
        test('should compute palette colors when supported or invalid colors are provided', () => {
            expect(computeColor(Colors.Violet, null, ColorPalette.Categorical, 0)).toBe(Colors.Violet);
            expect(computeColor(null, Colors.Royalblue, ColorPalette.Categorical, 0)).toBe(Colors.Royalblue);
            const firstLegacy = Object.values(LegacyColors)[0];
            expect(computeColor(null, firstLegacy, ColorPalette.Categorical, 0)).toBe(firstLegacy);
            expect(computeColor(null, Colors.Skyblue, ColorPalette.Sequential, 2)).toBe('skyblue-70');
            expect(computeColor(null, DivergentColors.SkyTeal, ColorPalette.Divergent, 1)).toBe('skyblue-darkteal-20');
            expect(computeColor(null, null, ColorPalette.Divergent, 0)).toBe('skyblue-darkteal-10');
            expect(computeColor(null, 'invalid' as Colors, ColorPalette.Categorical, 0)).toBe(Colors.Skyblue);
        });

        test('should warn and wrap the color index when it exceeds four', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(vi.fn);
            try {
                expect(computeColor(null, Colors.Skyblue, ColorPalette.Categorical, 5)).toBe(Colors.Skyblue);
                expect(warnSpy).toHaveBeenCalled();
            } finally {
                warnSpy.mockRestore();
            }
        });

        test('should return the data type class when the palette is default or sequential', () => {
            expect(getDataTypeClass()).toBe('lume-data-type--categorical');
            expect(getDataTypeClass(ColorPalette.Sequential)).toBe('lume-data-type--sequential');
        });
    });

    describe('errors.ts and warnings.ts', () => {
        test('should respect devOnly logging when switching from development to production', () => {
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(vi.fn);
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(vi.fn);
            const prevEnv = process.env.NODE_ENV;
            try {
                error(Errors.BarScaleNull);
                expect(errorSpy).toHaveBeenCalledTimes(1);

                process.env.NODE_ENV = 'production';
                error(Errors.BarScaleNull);
                logWarning(Warnings.EmptyData);
                expect(errorSpy).toHaveBeenCalledTimes(1);
                expect(warnSpy).not.toHaveBeenCalled();

                error(Errors.GraphProblem, new Error('boom'), false);
                expect(errorSpy).toHaveBeenCalledTimes(2);
            } finally {
                process.env.NODE_ENV = prevEnv;
                errorSpy.mockRestore();
                warnSpy.mockRestore();
            }
        });
    });
});
