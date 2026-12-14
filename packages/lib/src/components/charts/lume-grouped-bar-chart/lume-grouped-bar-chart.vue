<template>
    <lume-chart
        v-bind="{ ...props, ...$attrs }"
        chart-type="grouped-bar"
        :options="allOptions"
        data-j-grouped-bar-chart
        v-on="componentEventPropagator"
    >
        <template #groups="groupProps">
            <lume-bar-group v-bind="groupProps" type="grouped" v-on="componentEventPropagator" />
        </template>
        <template v-for="(_, name) in slots" #[name]="slotData">
            <slot :name="name" v-bind="slotData || {}" />
        </template>
    </lume-chart>
</template>

<script setup lang="ts">
    import { computed, type ComputedRef, toRefs, useSlots } from 'vue';

    import LumeChart from '@/components/core/lume-chart';
    import LumeBarGroup from '@/components/groups/lume-bar-group';

    import { useEvents } from '@/composables/events';
    import { useOptions } from '@/composables/options';

    import type { BarChartOptions } from '@/types/options';
    import type { ChartEmits } from '@/types/events';
    import { Colors } from '@/types/utils';

    import { ORIENTATIONS } from '@/utils/constants';
    import { excludeGroups } from '@/utils/helpers';

    import { options as defaultOptions } from './defaults';
    import type { LumeGroupedBarChartProps } from './lume-grouped-bar-chart.types';

    const props = withDefaults(defineProps<LumeGroupedBarChartProps>(), {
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
    });

    // https://github.com/vuejs/core/issues/4294#issuecomment-1480392140
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface Emits extends ChartEmits {}
    const emit = defineEmits<Emits>();

    const { componentEventPropagator } = useEvents(emit);

    const slots = excludeGroups(useSlots());

    const { orientation, options } = toRefs(props);

    const baseOptions = computed(
        () => defaultOptions[orientation.value || ORIENTATIONS.VERTICAL] // needs to be computed so that default options are reactive
    );

    const { allOptions } = useOptions(options, baseOptions as ComputedRef<BarChartOptions>);
</script>
