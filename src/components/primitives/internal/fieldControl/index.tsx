import type { ReactNode } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize, type InputAddon } from "@bbr/types";

import { renderControlWithAddons } from "@bbr/internalComponent/renderAddon";

/** Props of {@link FieldControl} */
export type FieldControlProps = {
    /** The field element and what stands beside it inside the control */
    children: ReactNode;

    /** Class names of the control besides `control`: `is-loading`, `has-icons-right`, the own ones */
    className?: string;

    /** Size of the field: the addons take it. The normal one when omitted */
    size?: ElementSize;

    /** Addon rendered before the control */
    addonLeft?: InputAddon;

    /** Addon rendered after the control */
    addonRight?: InputAddon;
};

/**
 * The control of a field, with its addons when there are any.
 * The control stands alone; with an addon on either side it grows to fill the row between them
 *
 * @param props - Content and class names of the control, its size and the addons
 * @returns The control or the addons row around it
 */
const FieldControl = ({ children, className, size = ElementSize.Normal, addonLeft, addonRight }: FieldControlProps): ReactNode => {
    const control = (
        <div className={getClassName(["control", isNotNullish(addonLeft) || isNotNullish(addonRight) ? "is-expanded" : "", className])}>
            {children}
        </div>
    );

    return renderControlWithAddons(control, addonLeft, addonRight, size);
};

FieldControl.displayName = "FieldControl";

export default FieldControl;
