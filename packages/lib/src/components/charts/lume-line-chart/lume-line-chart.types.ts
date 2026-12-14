import type { Scale, ScaleGenerator } from '../../../composables/scales';
import type { Data } from '../../../types/dataset';
import type { LineChartOptions } from '../../../types/options';
import type { Colors, DivergentColors } from '../../../types/utils';

export interface LumeLineChartProps {
    /**
     * Datasets to render in the chart.
     */
    data: Data;

    /**
     * Category labels for each data point.
     */
    labels?: Array<string>;

    /**
     * Default color for datasets without an explicit color.
     */
    color?: Colors | DivergentColors;

    /**
     * Visible title displayed above the chart.
     */
    title?: string | null;

    /**
     * Accessible title announced to screen readers.
     */
    chartTitle?: string | null;

    /**
     * Accessible description announced to screen readers.
     */
    chartDescription?: string | null;

    /**
     * Custom scale or generator for the x-axis.
     */
    xScale?: ScaleGenerator | Scale | null;

    /**
     * Custom scale or generator for the y-axis.
     */
    yScale?: ScaleGenerator | Scale | null;

    /**
     * Line chart configuration options.
     */
    options?: LineChartOptions;

    /**
     * Additional CSS classes applied to the chart.
     */
    classList?: string | Array<string>;

    /**
     * Controlled index of the currently hovered data point.
     */
    hoveredIndex?: number | null;
}
