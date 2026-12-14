import type { Placement } from '@popperjs/core';
import type { TooltipOptions } from '../../../types/options';

export interface TooltipItem {
    /**
     * Color token for the item symbol.
     */
    color?: string;

    /**
     * Label displayed for the tooltip item.
     */
    label: string;

    /**
     * Value displayed for the tooltip item.
     */
    value?: number | string;

    /**
     * Whether the item supplies the tooltip summary.
     */
    isSummary?: true;
}

export interface LumeTooltipProps {
    /**
     * Whether the tooltip is open.
     */
    opened?: boolean;

    /**
     * Element used to anchor the tooltip.
     */
    targetElement?: Element | null;

    /**
     * Items displayed in the tooltip.
     */
    items: Array<TooltipItem>;

    /**
     * Preferred tooltip placement relative to its target.
     */
    position?: Placement;

    /**
     * Whether to use fixed tooltip positioning.
     */
    fixedPositioning?: boolean;

    /**
     * Whether to reverse the tooltip item order.
     */
    inverse?: boolean;

    /**
     * Additional Popper modifiers for tooltip positioning.
     */
    modifiers?: Array<unknown> | null;

    /**
     * Title displayed at the tooltip top.
     */
    title?: string | number | null;

    /**
     * Fallback label for the tooltip summary.
     */
    summary?: string | null;

    /**
     * Tooltip configuration options.
     */
    options?: TooltipOptions;
}
