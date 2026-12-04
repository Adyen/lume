import { afterEach, describe, expect, test, vi } from 'vitest';
import { useFormat } from './format';

describe('format.ts', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('d3 formatter', () => {
        test('should format percentages when a d3 format string is provided', () => {
            const formatValue = useFormat('~p'); // percentage

            expect(formatValue(0.1)).toBe('10%');
        });

        test('should warn and return unchanged values when the format string is invalid', () => {
            const spy = vi.spyOn(console, 'warn');

            const formatValue = useFormat('d293nc df'); // invalid

            expect(spy).toHaveBeenCalledTimes(1);
            expect(formatValue(0.1)).toBe(0.1);
        });
    });

    describe('custom formatter', () => {
        const customFormatter = vi.fn(v => 'test ' + v);

        test('should call the custom formatter when a function is provided', () => {
            const formatValue = useFormat(customFormatter);

            expect(formatValue(1)).toBe('test 1');
            expect(customFormatter).toHaveBeenCalledTimes(1);
        });
    });

    describe('invalid formatter', () => {
        test('should return unchanged values when the formatter is null', () => {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            const formatValue = useFormat(null);

            expect(formatValue(1)).toBe(1);
        });

        test('should return unchanged values when the formatter is undefined', () => {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            const formatValue = useFormat();

            expect(formatValue(1)).toBe(1);
        });
    });
});
