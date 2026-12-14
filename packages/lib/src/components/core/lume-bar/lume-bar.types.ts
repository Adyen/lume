export type BarTransitionProperty = 'width' | 'height';

export interface LumeBarProps {
    /**
     * Horizontal position of the bar.
     */
    x?: number;

    /**
     * Vertical position of the bar.
     */
    y?: number;

    /**
     * Width of the bar in pixels.
     */
    width: number;

    /**
     * Height of the bar in pixels.
     */
    height: number;

    /**
     * Additional CSS classes applied to the bar.
     */
    classList?: string | Array<string>;

    /**
     * Whether the bar displays faded styling.
     */
    isFaded?: boolean;

    /**
     * Whether the bar represents a negative value.
     */
    isNegative?: boolean;

    /**
     * Bar dimension to animate, or false.
     */
    transition?: BarTransitionProperty | false;
}
