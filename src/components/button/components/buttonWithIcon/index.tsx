import { forwardRef } from "react";

import { getClassName, isNullOrEmpty } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import { mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import type { ButtonWithIconProps } from "../../types";

/** Button with icon component */
const ButtonWithIcon = forwardRef<HTMLButtonElement, ButtonWithIconProps>(function ButtonWithIcon(
    {
        className,
        disabled,
        isLoading,
        static: isStatic,
        onClick,
        caption,
        icon,

        type = "button",
        name,
        value,
        form,
        autoFocus,
        ariaLabel,

        title,
        data
    },
    ref
) {
    const iconClassName: string | undefined = isNullOrEmpty(caption)
        ? icon.className
        : getClassName([icon.className, icon.position === ElementPosition.Right ? "bbr-icon--right" : "bbr-icon--left"]);

    className = isNullOrEmpty(caption) ? getClassName([className, "bbr-button--icon-only"]) : className;

    const dataAttributes = mapDataAttributes(data);

    const elementProps = {
        ...dataAttributes,

        ref,
        type,
        name,
        value,
        form,
        title,
        onClick,
        autoFocus,
        "aria-label": ariaLabel,
        className,
        "aria-busy": isLoading || undefined,
        disabled: disabled || isLoading || isStatic
    };

    if (icon.position === ElementPosition.Right) {
        return (
            // eslint-disable-next-line react/button-has-type -- the type comes from the caller: `button` unless it is set
            <button {...elementProps}>
                {caption}

                <Icon
                    {...icon}

                    className={iconClassName}
                />
            </button>
        );
    }

    return (
        // eslint-disable-next-line react/button-has-type -- the type comes from the caller: `button` unless it is set
        <button {...elementProps}>
            <Icon
                {...icon}

                className={iconClassName}
            />

            {caption}
        </button>
    );
});

export default ButtonWithIcon;
