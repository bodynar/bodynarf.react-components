import { FC, useCallback } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import { TagIconProps, TagProps, TagTextProps } from "..";

import "./style.scss";

/** Single tag item */
const Tag: FC<TagProps> = ({
    size = ElementSize.Normal, style = ElementColor.Default,
    rounded = false, light = false, lightColor = false,
    outlined = false, customColor,

    onClick, onRemove,
    className, title, data,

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
        isNullish(onClick) ? "" : "is-clickable",
    ]);

    const onDeleteClick = useCallback((e: React.MouseEvent<HTMLSpanElement>) => {
        e.stopPropagation();
        onRemove!();
    }, [onRemove]);

    const tag = (
        <span
            {...mapDataAttributes(data)}

            title={title}
            onClick={onClick}
            className={elClassName}
            style={isNullish(customColor)
                ? undefined
                : {
                    color: customColor?.color,
                    backgroundColor: customColor?.backgroundColor,
                }
            }
        >
            <TagContent {...contentProps} />
        </span>
    );

    if (isNullish(onRemove)) {
        return tag;
    }

    return (
        <div className="tags has-addons">
            {tag}
            <span
                role="button"
                onClick={onDeleteClick}
                className={getClassName(["tag", "is-delete", "is-clickable", getSizeClassName(size, ElementSize.Normal)])}
            />
        </div>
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
            {isNotNullish(iconLeft)
                ? (
                    <span className="icon is-small bbr-tag__icon-left">
                        <Icon {...iconLeft} />
                    </span>
                )
                : null}

            {content}

            {isNotNullish(iconRight)
                ? (
                    <span className="icon is-small bbr-tag__icon-right">
                        <Icon {...iconRight} />
                    </span>
                )
                : null}
        </>
    );
};
