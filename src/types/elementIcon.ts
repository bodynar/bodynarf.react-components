import type { HorizontalPosition } from "./enums/elementPosition";
import type { ElementSize } from "./enums/elementSize";

/** Icon for component  */
export type ElementIcon = {
    /**
     * Icon name. Must be without `bi-`
     * @see https://icons.getbootstrap.com/
     * @example <Icon name="info-square-fill" />
     * // Will render icon "Info square fill"
     * // https://icons.getbootstrap.com/icons/info-square-fill/
     */
    name: string;

    /** Additional classname */
    className?: string;

    /** Icon size */
    size?: ElementSize;

    /**
     * Position
     * Works only with other content
     */
    position?: HorizontalPosition;
};
