import type { FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementSize, type FloatPosition } from "@bbr/types";
import { getButtonStyleClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import { ButtonStyle } from "@bbr/components/button";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import { type FloatButtonProps, FloatButtonShape } from "../types";

/** Default corner the button is pinned to. */
const DEFAULT_POSITION: FloatPosition = "bottom-right";

/** Floating action button pinned to a screen corner. */
const FloatButton: FC<FloatButtonProps> = ({
    icon,
    caption,
    style = ButtonStyle.Primary,
    size = ElementSize.Normal,
    shape = FloatButtonShape.Circle,
    position = DEFAULT_POSITION,
    tooltip,
    disabled,
    ariaLabel,
    onClick,

    className,
    title,
    data
}) => {
    const elClassName = getClassName([
        "bbr-float-button",
        "button",
        getButtonStyleClassName(style),
        getSizeClassName(size),
        `bbr-float-button--${position}`,
        `bbr-float-button--${shape}`,
        caption ? "has-caption" : "",
        className
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <button
            {...dataAttributes}

            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={ariaLabel}
            className={elClassName}
            title={tooltip ?? title}
        >
            {isNullish(icon) ? null : <Icon size={size} name={icon} />}
            {caption ? <span className="bbr-float-button__caption">{caption}</span> : null}
        </button>
    );
};

export default FloatButton;
