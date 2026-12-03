<template>
    <div style="height: 80px; width: 300px">
        <lume-sparkline-chart :data="data" :labels="labels" />
    </div>
</template>

<script setup lang="ts">
    import { LumeSparklineChart } from '@adyen/lume';

    const data = [];
    const labels = [];
</script>
