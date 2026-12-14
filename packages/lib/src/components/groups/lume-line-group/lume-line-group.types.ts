import type { Scale } from '../../../composables/scales';
import type { DatasetValueObject, InternalData } from '../../../types/dataset';
import type { LineChartOptions } from '../../../types/options';
import type { ContainerSize } from '../../../types/size';
import type { Orientation } from '../../../types/utils';

export interface LumeLineGroupProps {
    /**
     * Normalized internal datasets to render.
     */
    data: InternalData<DatasetValueObject>;

    /**
     * Category labels for each data point.
     */
    labels?: Array<string | number>;

    /**
     * Line chart configuration options.
     */
    options?: LineChartOptions;

    /**
     * Chart orientation (`vertical` or `horizontal`).
     */
    orientation?: Orientation;

    /**
     * Computed x-axis scale.
     */
    xScale?: Scale | null;

    /**
     * Computed y-axis scale.
     */
    yScale?: Scale | null;

    /**
     * Index of the currently hovered data point.
     */
    hoveredIndex?: number;

    /**
     * Dimensions of the chart plotting area.
     */
    containerSize?: ContainerSize;

    /**
     * Enables animations when data changes.
     */
    transition?: boolean;

    /**
     * Additional CSS classes applied to the group.
     */
    classList?: string | Array<string>;

    /**
     * Controls point rendering and persistent visibility.
     */
    withPoints?: boolean | string;
}
