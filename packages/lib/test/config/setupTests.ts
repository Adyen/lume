import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/vue';
import ResizeObserver from 'resize-observer-polyfill';
import { afterEach } from 'vitest';

afterEach(() => {
    cleanup();
});

// jsdom does not implement ResizeObserver natively.
global.ResizeObserver = ResizeObserver;
global.structuredClone = object => JSON.parse(JSON.stringify(object));
global.waitFor = (assertion, { interval = 20, timeout = 1000 } = {}) => {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();

        const tryAgain = () => {
            setTimeout(() => {
                try {
                    resolve(assertion());
                } catch (err) {
                    if (Date.now() - startTime > timeout) {
                        reject(err);
                    } else {
                        tryAgain();
                    }
                }
            }, interval);
        };

        tryAgain();
    });
};

export {};
