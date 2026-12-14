<template>
    <component
        :is="component"
        v-bind="{ ...props, ...$attrs }"
        :options="getBarChartOptions(options)"
        v-on="componentEventPropagator"
    >
        <template v-for="(_, name) in slots" #[name]="slotData">
            <slot :name="name" v-bind="slotData || {}" />
        </template>
    </component>
</template>

<script setup lang="ts">
    import { computed, defineAsyncComponent, useSlots } from 'vue';

    import { useEvents } from '@/composables/events';

    import type { BarChartOptions, Options, TooltipOptions } from '@/types/options';
    import type { ChartEmits } from '@/types/events';
    import { Colors } from '@/types/utils';

    import { ORIENTATIONS } from '@/utils/constants';
    import { excludeGroups, singleDatasetValidator } from '@/utils/helpers';

    import type { LumeBarChartProps } from './lume-bar-chart.types';

    const LumeSingleBarChart = defineAsyncComponent(() => import('@/components/charts/lume-single-bar-chart'));
    const LumeGroupedBarChart = defineAsyncComponent(() => import('@/components/charts/lume-grouped-bar-chart'));
    const LumeStackedBarChart = defineAsyncComponent(() => import('@/components/charts/lume-stacked-bar-chart'));
    const COMPONENT_MAP = new Map([
        ['single', LumeSingleBarChart],
        ['grouped', LumeGroupedBarChart],
        ['stacked', LumeStackedBarChart],
    ]);

    const props = withDefaults(defineProps<LumeBarChartProps>(), {
        labels: undefined,
        color: Colors.Skyblue,
        title: null,
        chartTitle: null,
        chartDescription: null,
        xScale: null,
        yScale: null,
        options: () => ({}),
        classList: () => [],
        hoveredIndex: null,
        orientation: ORIENTATIONS.VERTICAL,
        type: null,
    });

    // https://github.com/vuejs/core/issues/4294#issuecomment-1480392140
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface Emits extends ChartEmits {}
    const emit = defineEmits<Emits>();

    const { componentEventPropagator } = useEvents(emit);

    const slots = excludeGroups(useSlots());

    function getBarChartOptions(options: Options): BarChartOptions {
        return {
            ...options,
            startOnZero: true, // Bar chart always starts on zero,
            tooltipOptions: {
                ...((options?.tooltipOptions as TooltipOptions) || {}),
                position: props.orientation === ORIENTATIONS.HORIZONTAL ? 'right' : undefined,
            },
        };
    }

    const component = computed(() => {
        // Single bar chart
        if (singleDatasetValidator(props.data)) {
            return COMPONENT_MAP.get('single');
        }

        if (!props.type) {
            throw new Error("Bar chart needs a type when there's multiple datasets.");
        }

        return COMPONENT_MAP.get(props.type);
    });
</script>
