import { computed, ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3';

import {
    actionEventHandlerTemplate,
    captureAction,
    storybookDocsParameter,
    withSizeArgs,
    withSizeArgTypes,
} from '@/docs/storybook-helpers';
import DATASETS from '@/docs/storybook-data/base-data';

import basicExample from './__tests__/lume-line-chart-basic-example.vue?raw';
import multipleDatasetsExample from './__tests__/lume-line-chart-multiple-datasets-example.vue?raw';
import multipleDatasetsWithEmptyLabelsExample from './__tests__/lume-line-chart-multiple-datasets-with-empty-labels-example.vue?raw';
import multipleDatasetsWithCustomTooltipExample from './__tests__/lume-line-chart-multiple-datasets-with-custom-tooltip-example.vue?raw';
import customTooltipExample from './__tests__/lume-line-chart-custom-tooltip-example.vue?raw';
import emptyExample from './__tests__/lume-line-chart-empty-example.vue?raw';

import LumeLineChart from './lume-line-chart.vue';
import LumeTooltip from '../../core/lume-tooltip/index';
import LumeTooltipSummary from '../../core/lume-tooltip/components/lume-tooltip-summary/index';
import { Colors } from '@/types/utils';

const meta: Meta<typeof LumeLineChart> = {
    title: 'Charts/Line chart',
    component: LumeLineChart,
    argTypes: {
        ...withSizeArgTypes(),
        data: {
            control: 'object',
            description: 'Chart data.',
        },
        labels: {
            control: 'object',
            description: 'Chart labels.',
        },
        options: {
            control: 'object',
            description: 'Chart/axes options.',
        },
        title: {
            control: 'text',
            description: 'Chart title',
        },
        hoveredIndex: {
            control: 'number',
            description: 'Chart hovered index',
        },
    },
    args: {
        ...withSizeArgs(),
        title: 'Line chart',
    },
};

export default meta;

type Story = StoryObj<typeof LumeLineChart>;

export const Basic: Story = {
    parameters: storybookDocsParameter(basicExample),
    render: args => ({
        components: { LumeLineChart },
        setup() {
            return { args, captureAction };
        },
        template: `<div :style="{ width: args.width + 'px', height: args.height + 'px' }">
    <lume-line-chart v-bind="args" ${actionEventHandlerTemplate} />
</div>`,
    }),
    args: {
        ...DATASETS.CatsMetIn2023,
        title: 'Cats met in 2023',
    },
};

export const MultipleDatasets: Story = {
    parameters: storybookDocsParameter(multipleDatasetsExample),
    render: args => ({
        components: { LumeLineChart },
        setup() {
            return { args, captureAction };
        },
        template: `<div :style="{ width: args.width + 'px', height: args.height + 'px' }">
    <lume-line-chart v-bind="args" ${actionEventHandlerTemplate} />
</div>`,
    }),
    args: {
        ...DATASETS.AnimalsMetIn2023,
        title: 'Pets met in 2023',
    },
};

export const MultipleDatasetsWithEmptyLabels: Story = {
    parameters: storybookDocsParameter(multipleDatasetsWithEmptyLabelsExample),
    render: args => ({
        components: { LumeLineChart },
        setup() {
            return { args, captureAction };
        },
        template: `<div :style="{ width: args.width + 'px', height: args.height + 'px' }">
    <lume-line-chart v-bind="args" ${actionEventHandlerTemplate} />
</div>`,
    }),
    args: {
        ...DATASETS.AnimalsMetIn2023WithEmptyLabels,
        title: 'Pets met in 2023',
    },
};

export const MultipleDatasetsWithCustomTooltip: Story = {
    parameters: storybookDocsParameter(multipleDatasetsWithCustomTooltipExample),
    render: args => ({
        components: { LumeLineChart, LumeTooltip, LumeTooltipSummary },
        setup() {
            const showSummary = ref(false);
            const customItemsFunction = (data, hoveredIndex) => {
                if (hoveredIndex > -1) {
                    return data.map(item => ({
                        ...item,
                        value: item.values[hoveredIndex]?.value ?? 0,
                    }));
                }
                return [];
            };
            const computeTotal = (data, hoveredIndex) => {
                if (hoveredIndex > -1) {
                    return data.reduce((acc, current) => acc + (current.values[hoveredIndex]?.value ?? 0), 0);
                }
                return 0;
            };
            return {
                args,
                captureAction,
                showSummary,
                customItemsFunction,
                computeTotal,
            };
        },
        template: `<div :style="{ width: args.width + 'px', height: args.height + 'px' }">
    <lume-line-chart v-bind="args" ${actionEventHandlerTemplate}>
      <template #tooltip = "{ opened, data, hoveredIndex, targetElement, handleMouseEnter, handleMouseLeave }">
        <lume-tooltip
          :opened="opened"
          :items="customItemsFunction(data, hoveredIndex)"
          :target-element="targetElement"
          :options="args.options.tooltipOptions"
          position="top"
          @tooltip-mouseenter="handleMouseEnter"
          @tooltip-mouseleave="handleMouseLeave"
        >
          <template #title>
            <button @click="showSummary = !showSummary">
              <template v-if="showSummary">Hide</template>
              <template v-else>Show</template> additional information
            </button>
          </template>
          <template #summary>
            <lume-tooltip-summary v-show="showSummary">Total number of pets: {{ computeTotal(data, hoveredIndex) }}</lume-tooltip-summary>
          </template>
        </lume-tooltip>
       </template>
    </lume-line-chart>
</div>`,
    }),
    args: {
        ...DATASETS.AnimalsMetIn2023,
        title: 'Pets met in 2023',
        options: {
            tooltipOptions: {
                withPointerEvents: true,
            },
        },
    },
};

export const CustomTooltip: Story = {
    parameters: storybookDocsParameter(customTooltipExample),
    render: args => ({
        components: { LumeLineChart, LumeTooltip },
        setup() {
            const computedColor = computed(() => Colors[args.color]);
            const customItemsFunction = (data, hoveredIndex) => {
                if (hoveredIndex > -1) {
                    const { color, label, values } = data[0];
                    return [
                        {
                            color,
                            label,
                            value: `${values[hoveredIndex].value ?? 0} dogs`,
                        },
                    ];
                }
                return [];
            };
            return { args, customItemsFunction, computedColor, captureAction };
        },
        template: `<div :style="{ width: args.width + 'px', height: args.height + 'px' }">
    <lume-line-chart v-bind="args" ${actionEventHandlerTemplate}>
      <template #tooltip="{ opened, data, hoveredIndex, targetElement }">
        <lume-tooltip :opened="opened" :items="customItemsFunction(data, hoveredIndex)" :target-element="targetElement" position="top"/>
      </template>
    </lume-line-chart>
  </div>`,
    }),
    args: {
        ...DATASETS.Single,
        options: {
            yAxisOptions: {
                skip: 2,
            },
            xAxisOptions: {
                skip: 2,
            },
        },
    },
};

export const Empty: Story = {
    parameters: storybookDocsParameter(emptyExample),
    render: args => ({
        components: { LumeLineChart },
        setup() {
            return { args, captureAction };
        },
        template: `<div :style="{ width: args.width + 'px', height: args.height + 'px' }">
    <lume-line-chart v-bind="args" ${actionEventHandlerTemplate} />
</div>`,
    }),
    args: {
        ...DATASETS.Empty,
    },
};
