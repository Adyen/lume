<template>
    <ul class="lume-chart-legend" :aria-label="ariaLabel" data-j-chart-legend @mouseleave="emit('mouseleave')">
        <li v-for="(dataset, index) in data" :key="`legend-item-${index}`" class="lume-chart-legend__list-item">
            <button
                type="button"
                class="lume-chart-legend__item lume-typography--caption"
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
            </button>
        </li>
    </ul>
</template>

<script setup lang="ts">
    import type { LumeChartLegendProps } from './lume-chart-legend.types';

    import type { LegendEventPayload } from '@/types/events';

    withDefaults(defineProps<LumeChartLegendProps>(), {
        ariaLabel: 'Chart legend',
    });

    const emit = defineEmits<{
        (e: 'click' | 'mouseenter', p: LegendEventPayload): void;
        (e: 'mouseleave'): void;
    }>();
</script>

<style lang="scss" scoped>
    @use './styles';
</style>
