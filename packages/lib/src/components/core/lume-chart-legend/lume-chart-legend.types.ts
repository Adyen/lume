import type { InternalData } from '../../../types/dataset';

export interface LumeChartLegendProps {
    /**
     * Datasets displayed in the chart legend.
     */
    data: InternalData;

    /**
     * Accessible label for the legend list.
     */
    ariaLabel?: string;
}
