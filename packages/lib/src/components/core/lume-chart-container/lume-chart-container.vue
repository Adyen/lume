<template>
    <figure
        ref="resizeRef"
        :aria-labelledby="titleId"
        :aria-describedby="descId"
        class="lume-chart-container"
        :class="{
            'lume-chart-container--minimum': !noMinSize,
        }"
        data-j-chart-container
    >
        <slot name="header" />

        <svg
            ref="root"
            class="lume-chart-container__svg"
            :class="{
                'lume-chart-container__svg--transparent': transparentBackground,
            }"
            :height="svgHeight"
            :tabindex="keyboardNavigable ? 0 : undefined"
            data-j-chart-container__root
            @click="emit('click', $event)"
            @mouseenter="emit('mouseenter', $event)"
            @mouseleave="emit('mouseleave', $event)"
            @focus="emit('focus', $event)"
            @blur="emit('blur', $event)"
            @keydown="emit('keydown', $event)"
        >
            <title v-if="resolvedChartTitle" :id="titleId">{{ resolvedChartTitle }}</title>
            <desc v-if="resolvedChartDescription" :id="descId">{{ resolvedChartDescription }}</desc>
            <g
                :transform="`translate(${margins.left}, ${margins.top})`"
                class="lume-chart-container__group"
                data-j-chart-container__group
            >
                <slot />
            </g>
        </svg>

        <slot name="footer" />

        <slot name="extra" />
    </figure>
</template>

<script setup lang="ts">
    import { computed, inject, onMounted, ref, toRefs, watchEffect } from 'vue';

    import { useResizeObserver } from '@/composables/resize';
    import { ORIENTATIONS } from '@/utils/constants';
    import { warn, Warnings } from '@/utils/warnings';
    import type { ContainerSize } from '@/types/size';

    import type { LumeChartContainerProps } from './lume-chart-container.types';

    const props = withDefaults(defineProps<LumeChartContainerProps>(), {
        containerSize: () => ({ width: 0, height: 0 }),
        transparentBackground: false,
        noMinSize: false,
        orientation: ORIENTATIONS.VERTICAL,
        chartId: null,
        chartTitle: null,
        chartDescription: null,
        keyboardNavigable: false,
    });

    const emit = defineEmits<{
        (e: 'click', p: MouseEvent): void;
        (e: 'mouseenter' | 'mouseleave', p: MouseEvent): void;
        (e: 'focus' | 'blur', p: FocusEvent): void;
        (e: 'keydown', p: KeyboardEvent): void;
        (e: 'resize', value: ContainerSize): void;
    }>();

    const { margins, containerSize } = toRefs(props);

    const injectedChartID = inject<string | null>('chartID', null);
    const fallbackChartID = crypto.randomUUID();

    const resolvedChartID = computed(() => props.chartId || injectedChartID || fallbackChartID);
    const resolvedChartTitle = computed(() => props.chartTitle?.trim() || null);
    const resolvedChartDescription = computed(() => props.chartDescription?.trim() || null);
    const titleId = computed(() => (resolvedChartTitle.value ? `${resolvedChartID.value}-title` : undefined));
    const descId = computed(() => (resolvedChartDescription.value ? `${resolvedChartID.value}-desc` : undefined));

    onMounted(() => {
        if (!resolvedChartTitle.value) {
            warn(Warnings.MissingChartTitle);
        }
    });

    const root = ref<SVGElement>(null);
    const { resizeRef, resizeState } = useResizeObserver();

    // Required for horizontal charts
    const svgHeight = computed(() => containerSize.value.height + margins.value.top + margins.value.bottom);

    watchEffect(() => {
        if (!root.value) {
            return;
        }

        const { width } = resizeState.dimensions;
        const { height } = root.value.getBoundingClientRect();

        if (!width || (props.orientation === ORIENTATIONS.VERTICAL && !height)) {
            return;
        }

        const contentWidth = width - margins.value.left - margins.value.right;
        const contentHeight = height - margins.value.top - margins.value.bottom;

        const nextContainerSize = {
            width: contentWidth > 0 ? contentWidth : 0,
            height: contentHeight > 0 ? contentHeight : 0,
            outerWidth: width,
            outerHeight: height,
        };

        emit('resize', nextContainerSize);
    });
</script>

<style lang="scss" scoped>
    @use './styles';
</style>
