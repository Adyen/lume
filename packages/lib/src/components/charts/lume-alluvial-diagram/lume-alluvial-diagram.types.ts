import type { Data } from '../../../types/dataset';
import type { AlluvialDiagramOptions } from '../../../types/options';
import type { Colors, DivergentColors } from '../../../types/utils';

export interface LumeAlluvialDiagramProps {
    /**
     * Alluvial datasets to render in the diagram.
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
     * Alluvial diagram configuration options.
     */
    options?: AlluvialDiagramOptions;

    /**
     * Controlled ID of the currently hovered node or link.
     */
    hoveredElement?: number | string | null;
}
