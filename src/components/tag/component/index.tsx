import { type FC, useCallback } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import type { TagIconProps, TagProps, TagTextProps } from "../types";

import "../../../styles/tokens.scss";
import "./style.scss";

/** Single tag item */
const Tag: FC<TagProps> = ({
    size = ElementSize.Normal,
    style = ElementColor.Default,
    rounded = false,
    light = false,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    lightColor = false,
    outlined = false,
    customColor,

    onClick,
    onRemove,
    removeLabel = "Remove",
    className,
    title,
    data,

    ...contentProps
}) => {
    const isIconOnly = "icon" in contentProps;

    const elClassName = getClassName([
        "bbr-tag",
        "tag",
        className,
        getElementColorClassName(isNotNullish(customColor) ? ElementColor.Default : style),
        isIconOnly ? "bbr-tag--icon-only" : "",
        isNotNullish(customColor) ? "bbr-tag--custom" : "",
        (light || lightColor) && isNullish(customColor) ? "is-light" : "",
        outlined && isNullish(customColor) ? "is-outlined" : "",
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

    const tagStyle = isNullish(customColor)
        ? undefined
        : {
              color: customColor?.color,
              backgroundColor: customColor?.backgroundColor
          };

    const content = <TagContent {...contentProps} />;

    // A clickable tag is a real `<button>`: the keyboard and the screen readers get it for free
    const tag = isNullish(onClick) ? (
        <span
            {...dataAttributes}

            title={title}
            style={tagStyle}
            className={elClassName}
        >
            {content}
        </span>
    ) : (
        <button
            {...dataAttributes}

            type="button"
            title={title}
            style={tagStyle}
            onClick={onClick}
            className={elClassName}
        >
            {content}
        </button>
    );

    if (isNullish(onRemove)) {
        return tag;
    }

    return (
        <span className="bbr-tag__group">
            {tag}
            <button
                type="button"
                onClick={onDeleteClick}
                aria-label={removeLabel}
                className={getClassName([
                    "tag",
                    "bbr-tag__delete",
                    "is-delete",
                    "is-clickable",
                    getSizeClassName(size, ElementSize.Normal)
                ])}
            />
        </span>
    );
};

export default Tag;

/** Content of the tag: the text with the icons beside it, or the single icon */
const TagContent: FC<TagTextProps | TagIconProps> = (props) => {
    if ("icon" in props) {
        const { icon } = props;

        return (
            <span className="icon bbr-tag__icon">
                <Icon {...icon} />
            </span>
        );
    }

    const { content, iconLeft, iconRight } = props;

    return (
        <>
            {isNotNullish(iconLeft) ? (
                <span className="icon is-small bbr-tag__icon-left">
                    <Icon {...iconLeft} />
                </span>
            ) : null}

            {content}

            {isNotNullish(iconRight) ? (
                <span className="icon is-small bbr-tag__icon-right">
                    <Icon {...iconRight} />
                </span>
            ) : null}
        </>
    );
};
