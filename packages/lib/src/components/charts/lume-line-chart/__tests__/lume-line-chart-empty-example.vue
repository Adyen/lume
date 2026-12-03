<template>
    <div style="height: 360px; width: 540px">
        <lume-line-chart :data="data" :labels="labels" title="Line chart" />
    </div>
</template>

<script setup lang="ts">
    import { LumeLineChart } from '@adyen/lume';
    import type { Data } from '@adyen/lume';

    const data: Data = [];

    const labels: Array<string> = [];
</script>
