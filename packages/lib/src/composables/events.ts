import { computed, getCurrentInstance, inject, provide } from 'vue';
import type { ComputedRef, InjectionKey } from 'vue';

const LEGEND_CLICK_LISTENER_KEY: InjectionKey<ComputedRef<boolean>> = Symbol('lume-legend-click-listener');

const CHART_EVENTS = [
    'axis-click',
    'axis-mouseenter',
    'axis-mouseleave',

    'rendered',
    'resize',

    'data-changed',
    'labels-changed',

    'chart-click',
    'chart-mouseenter',
    'chart-mouseleave',

    'legend-click',
    'legend-mouseenter',
    'legend-mouseleave',

    'bar-click',
    'line-click',
    'point-click',
    'node-click',
    'node-mouseenter',
    'node-mouseleave',
    'link-click',
    'link-mouseenter',
    'link-mouseleave',

    'tooltip-opened',
    'tooltip-moved',
    'tooltip-closed',

    'hovered-index-changed',
    'update:hoveredIndex',
];

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

function toCamelCase(name: string): string {
    return name.replace(/-([a-z])/g, (_, char: string) => char.toUpperCase());
}

function toVue3HandlerKey(name: string): string {
    return `on${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

// Mirrors Bento's useListeners() composable so it can be replaced directly after migration.
export function useListeners(): Record<string, unknown> {
    const instance = getCurrentInstance();
    if (__VUE_VERSION__ === 2) {
        return (instance?.proxy as { $listeners?: Record<string, unknown> })?.$listeners ?? {};
    }

    return (instance?.vnode.props as Record<string, unknown>) ?? {};
}

export function hasEventListener(listeners: Record<string, unknown>, eventName: string): boolean {
    const pattern =
        __VUE_VERSION__ === 2
            ? new RegExp(`^[~!&]*${escapeRegExp(eventName)}$`)
            : new RegExp(
                  `^(?:${escapeRegExp(toVue3HandlerKey(eventName))}|${escapeRegExp(toVue3HandlerKey(toCamelCase(eventName)))})(?:Once|Capture|Passive)*$`
              );

    return Object.keys(listeners).some(key => pattern.test(key));
}

// Used to propagate events from the top-most component (needed for Vue 2)
export const useEvents = (emit: (e: string, p: unknown) => void, chartID?: string) => {
    const listeners = useListeners();
    const inheritedLegendClickListener = inject(LEGEND_CLICK_LISTENER_KEY, null);
    const hasLegendClickListener =
        inheritedLegendClickListener ?? computed(() => hasEventListener(listeners, 'legend-click'));

    if (!inheritedLegendClickListener) {
        provide(LEGEND_CLICK_LISTENER_KEY, hasLegendClickListener);
    }

    function emitInternalEvent(eventName: string, ...args: Array<unknown>) {
        if (__VUE_VERSION__ === 2) {
            document.dispatchEvent(
                new CustomEvent(`${chartID}_${eventName}`, {
                    detail: [...args],
                })
            );
        }
    }

    function listenInternalEvent(eventName: string, listener: (...args: Array<unknown>) => void) {
        if (__VUE_VERSION__ === 2) {
            document.addEventListener(`${chartID}_${eventName}`, (e: CustomEventInit) => listener(...e.detail));
        }
    }

    const componentEventPropagator =
        __VUE_VERSION__ === 2
            ? CHART_EVENTS.reduce((acc, event) => {
                  acc[event] = payload => emit(event, payload);
                  return acc;
              }, {})
            : {};

    return { componentEventPropagator, emitInternalEvent, hasLegendClickListener, listenInternalEvent };
};
