<template>
    <path
        ref="root"
        class="lume-line"
        :class="{
            [`lume-stroke--${color}`]: true,
            'lume-line--dashed': dashed,
            'lume-line--transition': transition,
        }"
        :d="pathDefinition"
        :stroke-width="width"
        :style="{
            animationDelay: transition && animationDelay + 's',
            animationDuration: transition && animationDuration + 's',
        }"
        data-j-line
        @click="emit('click', $event)"
    />
</template>

<script lang="ts">
    const DEFAULT_LINE_WIDTH = 2; // 2px
</script>

<script setup lang="ts">
    import type { LumeLineProps } from './lume-line.types';

    import { onMounted, ref } from 'vue';

    import { svgCheck } from '@/utils/svg-check';

    import { Colors } from '@/types/utils';

    withDefaults(defineProps<LumeLineProps>(), {
        width: DEFAULT_LINE_WIDTH,
        color: Colors.Skyblue,
        dashed: false,
        transition: true,
        animationDelay: 0,
        animationDuration: 0.2,
    });

    const emit = defineEmits<{ (e: 'click', p: MouseEvent): void }>();

    const root = ref<SVGPathElement>(null);

    onMounted(() => svgCheck(root.value));
</script>

<style lang="scss" scoped>
    @use './styles';
</style>
