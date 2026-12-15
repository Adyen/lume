<template>
    <ul class="lume-chart-legend" :aria-label="ariaLabel" data-j-chart-legend @mouseleave="emit('mouseleave')">
        <li v-for="(dataset, index) in data" :key="`legend-item-${index}`" class="lume-chart-legend__list-item">
            <component
                :is="isInteractive ? 'button' : 'span'"
                :type="isInteractive ? 'button' : undefined"
                class="lume-chart-legend__item lume-typography--caption"
                :class="{
                    'lume-chart-legend__item--interactive': isInteractive,
                }"
                data-j-chart-legend__symbol-wrapper
                @click="emit('click', { index, dataset, event: $event })"
                @mouseenter="emit('mouseenter', { index, dataset, event: $event })"
            >
                <span
                    class="lume-chart-legend__symbol"
                    :class="`lume-background-color--${dataset.color}`"
                    aria-hidden="true"
                    data-j-chart-legend__symbol
                />
                {{ dataset.label || index }}
            </component>
        </li>
    </ul>
</template>

<script setup lang="ts">
    import { computed } from 'vue';

    import { hasEventListener, useListeners } from '@/composables/events';
    import type { LegendEventPayload } from '@/types/events';

    import type { LumeChartLegendProps } from './lume-chart-legend.types';

    const props = withDefaults(defineProps<LumeChartLegendProps>(), {
        ariaLabel: 'Chart legend',
        interactive: undefined,
    });

    const emit = defineEmits<{
        (e: 'click' | 'mouseenter', p: LegendEventPayload): void;
        (e: 'mouseleave'): void;
    }>();

    const listeners = useListeners();
    const isInteractive = computed(() => props.interactive ?? hasEventListener(listeners, 'click'));
</script>

<style lang="scss" scoped>
    @use './styles';
</style>
