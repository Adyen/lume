import type { ContainerSize } from '../../../types/size';
import type { InternalMargins, Orientation } from '../../../types/utils';

export interface LumeChartContainerProps {
    /**
     * Spacing around the chart plot area.
     */
    margins: InternalMargins;

    /**
     * Plot dimensions excluding the chart margins.
     */
    containerSize?: ContainerSize;

    /**
     * Whether the chart background is transparent.
     */
    transparentBackground?: boolean;

    /**
     * Whether to disable minimum container sizing.
     */
    noMinSize?: boolean;

    /**
     * Chart orientation (`vertical` or `horizontal`).
     */
    orientation?: Orientation;

    /**
     * Identifier used to generate accessible element IDs.
     */
    chartId?: string | null;

    /**
     * Accessible title announced to screen readers.
     */
    chartTitle?: string | null;

    /**
     * Accessible description announced to screen readers.
     */
    chartDescription?: string | null;

    /**
     * Whether the chart SVG is focusable for keyboard data navigation.
     */
    keyboardNavigable?: boolean;
}
