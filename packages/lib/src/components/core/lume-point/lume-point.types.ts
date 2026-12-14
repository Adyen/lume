import type { Colors } from '../../../types/utils';

export interface LumePointProps {
    /**
     * Horizontal position of the point.
     */
    x: number;

    /**
     * Vertical position of the point.
     */
    y: number;

    /**
     * Color applied to the point.
     */
    color?: Colors | string;

    /**
     * Radius of the point in pixels.
     */
    radius?: number;

    /**
     * Whether the point displays active styling.
     */
    active?: boolean;

    /**
     * Whether the point is visible.
     */
    visible?: boolean;
}
