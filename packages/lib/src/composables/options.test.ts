import { isRef, ref } from 'vue';
import { mount } from '@vue/test-utils';

import { useOptions, withOptions } from './options';

const getMixin = (options = {}, defaultOptions = {}) => {
    let mixin = null;
    mount({
        template: '<div></div>',
        setup() {
            mixin = useOptions(ref(options), ref(defaultOptions));
            return mixin;
        },
    });

    return mixin;
};

describe('options.ts', () => {
    describe('useOptions', () => {
        test('should return empty reactive options when no options are provided', async () => {
            const mixin = getMixin();

            expect(mixin).toHaveProperty('allOptions');
            expect(isRef(mixin.allOptions)).toBe(true);
            expect(mixin.allOptions.value).toEqual({});
        });

        test('should return custom options when options are provided as a ref', async () => {
            const options = ref({ some: 'thing' });
            const mixin = getMixin(options);

            expect(mixin.allOptions.value).toEqual(options.value);
        });

        test('should use default options when defaults are provided as a ref', async () => {
            const defaultOptions = ref({ some: 'thing' });
            const mixin = getMixin({}, defaultOptions);

            expect(mixin.allOptions.value).toEqual(defaultOptions.value);
        });

        test('should use default options when defaults are provided as an object', async () => {
            const defaultOptions = { some: 'thing' };
            const mixin = getMixin({}, defaultOptions);

            expect(mixin.allOptions.value).toEqual(defaultOptions);
        });

        test('should override defaults when custom options share the same keys', async () => {
            const options = ref({ some: 'thing else' });
            const defaultOptions = ref({ some: 'thing' });
            const mixin = getMixin(options, defaultOptions);

            expect(mixin.allOptions.value).toEqual(options.value);
        });
    });

    describe('withOptions', () => {
        test('should default options to an empty object when mounting with option props', () => {
            const component = mount({
                template: '<div></div>',
                props: {
                    ...withOptions(),
                },
            });
            const props = component.props();

            expect(props).toHaveProperty('options');
            expect(props.options).toEqual({});
        });
    });
});
