import type { Scale } from '../../../composables/scales';
import type { AlluvialNode } from '../../../types/alluvial';
import type { InternalData } from '../../../types/dataset';
import type { AlluvialDiagramOptions } from '../../../types/options';
import type { ContainerSize } from '../../../types/size';
import type { Orientation } from '../../../types/utils';

export interface LumeAlluvialGroupProps {
    /**
     * Normalized internal datasets to render.
     */
    data: InternalData<AlluvialNode>;

    /**
     * Category labels for each data point.
     */
    labels?: Array<string | number>;

    /**
     * Alluvial diagram configuration options.
     */
    options?: AlluvialDiagramOptions;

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
     * Identifier of the hovered node or link.
     */
    hoveredElementId?: number | string | null;
}
