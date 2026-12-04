import { computed, ref } from 'vue';
import { mount } from '@vue/test-utils';

import { useBase, withBase } from './base';

import { data, labels } from '@test/unit/mock-data';

import type { Orientation } from '@/types/utils';

const getMixin = (orientation: Orientation = 'horizontal') => {
    let mixin = null;
    mount({
        template: '<div></div>',
        setup() {
            mixin = useBase(ref(data), ref(labels), null, null, ref(orientation));
            return mixin;
        },
    });

    return mixin;
};

describe('base.ts', () => {
    describe('getMixin', () => {
        test('should expose data and container sizing when initialized', async () => {
            const mixin = getMixin();

            expect(mixin).toBeTruthy();
            expect(mixin).toHaveProperty('internalData');

            const dataset = mixin.internalData.value[0];
            expect(dataset).toHaveProperty('values');
            expect(dataset).toHaveProperty('color');
            expect(mixin).toHaveProperty('containerSize');
            expect(mixin).toHaveProperty('updateSize');
        });

        test('should update width and height when orientation is vertical', () => {
            const containerSize = { width: 123, height: 234 };
            const mixin = getMixin('vertical');

            expect(mixin.containerSize).not.toEqual(containerSize);
            mixin.updateSize(containerSize);
            expect(mixin.containerSize).toEqual(containerSize);
        });

        test('should update only width when orientation is horizontal', () => {
            const containerSize = { width: 123, height: 234 };
            const mixin = getMixin();

            expect(mixin.containerSize).not.toEqual(containerSize);
            mixin.updateSize(containerSize);
            expect(mixin.containerSize.width).toEqual(containerSize.width);
            expect(mixin.containerSize.height).not.toEqual(containerSize.height);
        });
    });

    describe('withBase', () => {
        test('should allow omitted labels when mounting with base props', () => {
            let mixin = null;

            const wrapper = mount(
                {
                    template: '<div></div>',
                    props: {
                        ...withBase(null),
                    },
                    setup() {
                        mixin = useBase(ref(data));
                        return mixin;
                    },
                },
                { props: { data } }
            );

            expect(wrapper.vm.$props.labels).toEqual(undefined);
        });

        test('should validate data when a custom validator is provided', () => {
            const component = {
                template: '<div></div>',
                props: {
                    ...withBase(inputData => !!inputData && inputData[0].values[0] === 123),
                },
                // Validation for our data set will fail
            };

            expect(component.props.data.validator([{ values: [123] }])).toBe(true);
            expect(component.props.data.validator([{ values: [321] }])).toBe(false);
        });

        test('should warn and reuse internal datasets when more than five datasets are passed', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(vi.fn);
            try {
                const sixDatasets = Array.from({ length: 6 }, (_, i) => ({
                    values: [i + 1],
                    label: `Set ${i}`,
                }));
                let mixin = null;
                mount({
                    template: '<div></div>',
                    setup() {
                        mixin = useBase(computed(() => sixDatasets));
                        return mixin;
                    },
                });
                const firstPass = mixin.internalData.value;
                expect(warnSpy).toHaveBeenCalled();

                let secondMixin = null;
                mount({
                    template: '<div></div>',
                    setup() {
                        secondMixin = useBase(computed(() => firstPass));
                        return secondMixin;
                    },
                });
                expect(secondMixin.internalData.value[0]).toBe(firstPass[0]);
            } finally {
                warnSpy.mockRestore();
            }
        });
    });
});
