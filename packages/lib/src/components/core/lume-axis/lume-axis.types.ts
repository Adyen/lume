import type { Scale } from '../../../composables/scales';
import type { AxisOptions } from '../../../types/options';
import type { ContainerSize } from '../../../types/size';
import type { Orientation } from '../../../types/utils';

export enum POSITIONS {
    left = 'left',
    bottom = 'bottom',
}

export interface LumeAxisProps {
    /**
     * Scale used to position axis ticks.
     */
    scale?: Scale | null;

    /**
     * Axis type (`x` or `y`).
     */
    type?: string;

    /**
     * Axis placement (`left` or `bottom`).
     */
    position?: POSITIONS;

    /**
     * Plot dimensions used for axis layout.
     */
    containerSize?: ContainerSize;

    /**
     * Index of the currently hovered tick.
     */
    hoveredIndex?: number;

    /**
     * Chart orientation (`vertical` or `horizontal`).
     */
    orientation?: Orientation;

    /**
     * Axis configuration options.
     */
    options?: AxisOptions;
}
