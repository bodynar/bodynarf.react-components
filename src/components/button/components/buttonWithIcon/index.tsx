import { FC } from "react";

import { getClassName, isNullOrEmpty } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import { mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import { ButtonWithIconProps } from "../..";

/** Button with icon component */
const ButtonWithIcon: FC<ButtonWithIconProps> = ({
    className, disabled, isLoading, static: isStatic,
    onClick,
    caption, icon,

    title, data,
}) => {
    const iconClassName: string | undefined = isNullOrEmpty(caption)
        ? icon.className
        : getClassName([
            icon.className,
            icon.position === ElementPosition.Right
                ? "bbr-icon--right"
                : "bbr-icon--left"
        ]);

    className = isNullOrEmpty(caption)
        ? getClassName([className, "bbr-button--icon-only"])
        : className;

    const dataAttributes = mapDataAttributes(data);

    if (icon.position === ElementPosition.Right) {
        return (
            <button
                {...dataAttributes}

                type="button"
                title={title}
                onClick={onClick}
                className={className}
                aria-busy={isLoading || undefined}
                disabled={disabled || isLoading || isStatic}
            >
                {caption}

                <Icon
                    {...icon}

                    className={iconClassName}
                />
            </button>
        );
    }

    return (
        <button
            {...dataAttributes}

            type="button"
            title={title}
            onClick={onClick}
            className={className}
            aria-busy={isLoading || undefined}
            disabled={disabled || isLoading || isStatic}
        >
            <Icon
                {...icon}

                className={iconClassName}
            />

            {caption}
        </button>
    );
};

export default ButtonWithIcon;
