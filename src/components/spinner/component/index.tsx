import type { FC } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { SpinnerProps } from "../types";

/** Circular loading indicator */
const Spinner: FC<SpinnerProps> = ({
    size = ElementSize.Normal,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color = ElementColor.Primary,
    style,
    overlay = false,
    visible = true,
    zIndex = 10,
    loadingLabel = "Loading",

    children,

    className,
    title,
    data
}) => {
    if (!visible) {
        return null;
    }

    const dataAttributes = mapDataAttributes(data);

    const spinnerClassName = getClassName([
        isNotNullish(children) ? "bbr-spinner__content" : "bbr-spinner",
        getElementColorClassName(style ?? color),
        getSizeClassName(size),
        className
    ]);

    const spinner = (
        <span
            {...(!overlay ? dataAttributes : {})}

            role="status"
            aria-label={loadingLabel}
            className={spinnerClassName}
            title={!overlay ? title : undefined}
        >
            {children}
        </span>
    );

    if (!overlay) {
        return spinner;
    }

    return (
        <div
            {...dataAttributes}

            title={title}
            style={{ zIndex }}
            className="bbr-spinner__overlay"
        >
            {spinner}
        </div>
    );
};

export default Spinner;
