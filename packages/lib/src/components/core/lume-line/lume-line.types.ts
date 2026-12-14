export interface LumeLineProps {
    /**
     * SVG path data defining the line.
     */
    pathDefinition: string;

    /**
     * Stroke width of the line in pixels.
     */
    width?: number;

    /**
     * Color token applied to the line stroke.
     */
    color?: string;

    /**
     * Whether the line uses a dashed stroke.
     */
    dashed?: boolean;

    /**
     * Whether to animate the line.
     */
    transition?: boolean;

    /**
     * Delay before the line animation, in seconds.
     */
    animationDelay?: number;

    /**
     * Duration of the line animation, in seconds.
     */
    animationDuration?: number;
}
