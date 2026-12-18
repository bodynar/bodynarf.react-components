import { FC, useState } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { useUpdateEffect } from "@bbr/hooks";
import { ElementSize } from "@bbr/types";
import { getSizeClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import { AvatarProps, AvatarShape } from "..";

/** Avatar component */
const Avatar: FC<AvatarProps> = ({
    src, alt, initials, icon,
    size = ElementSize.Normal,
    shape = AvatarShape.Circle,
    status,
    color,

    className, title, data,
    onClick, ariaLabel,
}) => {
    const [imageError, setImageError] = useState(false);

    // The failure belongs to the address that failed: a new `src` is loaded again
    useUpdateEffect(() => {
        setImageError(false);
    }, [src]);

    const classNames = getClassName([
        "bbr-avatar",
        className,
        getSizeClassName(size, ElementSize.Normal),
        `bbr-avatar--${shape}`,
        isNullish(onClick) ? undefined : "is-clickable",
    ]);

    const dataAttributes = mapDataAttributes(data);

    const showImage = isNotNullish(src) && !imageError;
    const showInitials = !showImage && isNotNullish(initials);
    const showIcon = !showImage && !showInitials && isNotNullish(icon);

    const content = (
        <>
            <div
                className="bbr-avatar__inner"
                style={(!showImage && isNotNullish(color)) ? { backgroundColor: color, color: "var(--bbr-white)" } : undefined}
            >
                {showImage ? (
                    <img
                        src={src}
                        alt={alt}
                        className="bbr-avatar__image"
                        onError={() => setImageError(true)}
                    />
                ) : null}

                {showInitials ? (
                    <span className="bbr-avatar__initials">
                        {initials}
                    </span>
                ) : null}

                {showIcon ? (
                    <Icon
                        name={icon}
                        className="bbr-avatar__icon"
                    />
                ) : null}
            </div>

            {isNotNullish(status) ? (
                <span className={getClassName(["bbr-avatar__status", `bbr-avatar__status--${status}`])} />
            ) : null}
        </>
    );

    // An avatar with `onClick` is a real `<button>`: the keyboard and the screen readers get it for free
    if (isNotNullish(onClick)) {
        return (
            <button
                {...dataAttributes}

                type="button"
                title={title}
                onClick={onClick}
                aria-label={ariaLabel}
                className={classNames}
            >
                {content}
            </button>
        );
    }

    return (
        <div
            {...dataAttributes}

            title={title}
            className={classNames}
        >
            {content}
        </div>
    );
};

export default Avatar;
