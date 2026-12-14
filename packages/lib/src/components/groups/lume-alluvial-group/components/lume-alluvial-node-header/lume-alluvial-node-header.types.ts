import type { AlluvialNodeHeaderAlignment } from '../../../../../types/alluvial';

export interface LumeAlluvialNodeHeaderProps {
    /**
     * Horizontal alignment of the header text.
     */
    align?: AlluvialNodeHeaderAlignment;

    /**
     * Horizontal position of the node header.
     */
    x: number;

    /**
     * Vertical position of the node header.
     */
    y: number;
}
