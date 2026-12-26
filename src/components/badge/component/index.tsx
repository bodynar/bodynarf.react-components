import type { FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementColor } from "@bbr/types";
import { getElementColorClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { BadgeProps } from "../types";

/** Overlay badge rendered on top-right of its child element */
const Badge: FC<BadgeProps> = ({
    children,
    value,
    dot = false,
    max = 99,
    showZero = true,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color = ElementColor.Danger,
    style,
    hidden = false,

    className,
    title,
    data
}) => {
    const dataAttributes = mapDataAttributes(data);

    const wrapperClassName = getClassName(["bbr-badge", className]);

    const badgeClassName = getClassName([
        "bbr-badge__indicator",
        getElementColorClassName(style ?? color),
        dot ? "bbr-badge__indicator--dot" : ""
    ]);

    const displayValue = isNullish(value) ? undefined : value > max ? `${max}+` : String(value);

    // The indicator needs something to show: the value or the dot
    const hasIndicator = !hidden && (dot || (!isNullish(value) && (showZero || value !== 0)));

    return (
        <div
            {...dataAttributes}

            title={title}
            className={wrapperClassName}
        >
            {children}
            {hasIndicator ? <span className={badgeClassName}>{dot ? null : displayValue}</span> : null}
        </div>
    );
};

export default Badge;

// TODO: the indicator of a dot badge has no text, so a screen reader does not announce it: the component needs
// a `label` prop that becomes `aria-label` of the indicator.
// Left out by the decision of the owner and waits for the next release
