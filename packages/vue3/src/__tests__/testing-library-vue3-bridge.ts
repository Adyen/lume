import {
    cleanup as cleanupVue3,
    fireEvent as fireEventVue3,
    type RenderOptions,
    type RenderResult,
    render as renderVue3,
    screen as screenVue3,
    waitForElementToBeRemoved as waitForElementToBeRemovedVue3,
    waitFor as waitForVue3,
    within as withinVue3,
} from '../../node_modules/@testing-library/vue';

type CompatRenderOptions = RenderOptions & {
    scopedSlots?: RenderOptions['slots'];
    provide?: NonNullable<RenderOptions['global']>['provide'];
    stubs?: NonNullable<RenderOptions['global']>['stubs'];
};

export const render = (
    component: Parameters<typeof renderVue3>[0],
    options?: CompatRenderOptions
): RenderResult & {
    updateProps: (props: Record<string, unknown>) => Promise<void>;
} => {
    const { scopedSlots, provide, stubs, slots, global: globalOptions, ...rest } = options ?? {};

    const mergedSlots = scopedSlots ? { ...slots, ...scopedSlots } : slots;
    const globalConfig =
        globalOptions || provide || stubs
            ? {
                  ...globalOptions,
                  ...(provide ? { provide: { ...globalOptions?.provide, ...provide } } : {}),
                  ...(stubs ? { stubs: { ...globalOptions?.stubs, ...stubs } } : {}),
              }
            : undefined;

    const renderResult = renderVue3(component, {
        ...rest,
        ...(mergedSlots ? { slots: mergedSlots } : {}),
        ...(globalConfig ? { global: globalConfig } : {}),
    });

    return {
        ...renderResult,
        updateProps: renderResult.rerender,
    };
};

export const fireEvent = fireEventVue3;
export const screen = screenVue3;
export const cleanup = cleanupVue3;
export const waitFor = waitForVue3;
export const within = withinVue3;
export const waitForElementToBeRemoved = waitForElementToBeRemovedVue3;

export type { RenderOptions, RenderResult } from '../../node_modules/@testing-library/vue';
