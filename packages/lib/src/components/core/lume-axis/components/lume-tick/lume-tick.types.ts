import type { AxisMixinFunction } from '../../types';

export interface LumeTickProps {
    /**
     * Formatted value displayed as the tick label.
     */
    value: string | number;

    /**
     * SVG attributes applied to the tick group.
     */
    group: ReturnType<AxisMixinFunction>;

    /**
     * SVG attributes for the label background.
     */
    ghost: ReturnType<AxisMixinFunction>;

    /**
     * SVG attributes applied to the tick label.
     */
    label: ReturnType<AxisMixinFunction>;

    /**
     * SVG attributes applied to the tick gridline.
     */
    gridline: ReturnType<AxisMixinFunction>;

    /**
     * Whether the tick displays hover styling.
     */
    isHovered?: boolean;

    /**
     * Whether the tick label is hidden.
     */
    isHidden?: boolean;

    /**
     * Whether to render the tick gridline.
     */
    withGridlines?: boolean;
}
