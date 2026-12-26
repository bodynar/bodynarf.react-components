import { type FC, type HTMLAttributes, useCallback } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getClickableElementProps, getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import type { ChipProps } from "../types";

import "../../../styles/tokens.scss";
import "./style.scss";

/** Single chip item */
const Chip: FC<ChipProps> = ({
    content,
    size = ElementSize.Normal,
    style = ElementColor.Default,
    rounded = false,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    lightColor = false,
    light = false,
    customColor,

    onClick,
    onRemove,
    removeLabel = "Remove",
    className,
    title,
    data
}) => {
    if (isNotNullish(customColor)) {
        style = ElementColor.Default;
    }

    const elClassName = getClassName([
        "bbr-chip",
        "tag",
        className,
        getElementColorClassName(style),
        isNotNullish(customColor) ? "bbr-chip--custom" : "",
        (light || lightColor) && isNullish(customColor) ? "is-light" : "",
        rounded ? "is-rounded" : "",
        getSizeClassName(size, ElementSize.Normal),
        isNullish(onClick) ? "" : "is-clickable"
    ]);

    const onDeleteClick = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            e.stopPropagation();
            onRemove!();
        },
        [onRemove]
    );

    const dataAttributes = mapDataAttributes(data);

    // When both actions are available, keep them as separate Tab stops with independent accessible names.
    const separateActions = isNotNullish(onClick) && isNotNullish(onRemove);
    const actionProps: HTMLAttributes<HTMLSpanElement> = isNullish(onClick)
        ? {}
        : { ...getClickableElementProps<HTMLSpanElement>(), onClick };

    const chipStyle = isNullish(customColor)
        ? undefined
        : {
              color: customColor?.color,
              backgroundColor: customColor?.backgroundColor
          };

    return (
        <span
            {...dataAttributes}
            {...(separateActions ? {} : actionProps)}

            title={title}
            style={chipStyle}
            className={elClassName}
        >
            {separateActions ? (
                <span {...actionProps} className="bbr-chip__action">
                    {content}
                </span>
            ) : (
                content
            )}
            {isNotNullish(onRemove) ? (
                <button
                    type="button"
                    onClick={onDeleteClick}
                    aria-label={removeLabel}
                    className="bbr-chip__delete delete is-small is-clickable"
                />
            ) : null}
        </span>
    );
};

export default Chip;
