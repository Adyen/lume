<template>
    <text
        class="lume-alluvial-group__node-value"
        :y="bottom ? '.2em' : '-.2em'"
        :dominant-baseline="bottom ? 'hanging' : 'auto'"
    >
        <slot />
    </text>
</template>

<script lang="ts" setup>
    import type { LumeAlluvialNodeValueProps } from './lume-alluvial-node-value.types';

    withDefaults(defineProps<LumeAlluvialNodeValueProps>(), {
        bottom: true,
    });
</script>

<style lang="scss" scoped>
    @use '../../styles';
</style>
