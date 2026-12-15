import { ReactNode, useCallback, useState, FC } from "react";

import { isNullOrEmpty, isNotNullish, isNullish, getClassName } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import { getSizeClassName, mapDataAttributes, warnInDevelopment } from "@bbr/utils";
import { ButtonStyle } from "@bbr/components/button";
import Icon from "@bbr/components/icon";

import "./style.scss";

import { ToggleButtonContentRequirement, ToggleButtonProps } from "..";

/**
 * ToggleButton view: requires `caption` or `icon`, an empty one renders nothing.
 * Solid when active, outlined when inactive (if `outlined` is set)
 * @see ToggleButton
 */
const ToggleButtonView: FC<ToggleButtonProps> = (props) => {
    const {
        caption, icon,
        active: controlledActive,
        defaultActive = false,
        onToggle,
        style = ButtonStyle.Primary,
        size,
        outlined = false,
        rounded = false,
        disabled = false,
        tabIndex,

        className, title, data,
    } = props;

    const isControlled = isNotNullish(controlledActive);
    const [internalActive, setInternalActive] = useState<boolean>(defaultActive);

    const onClick = useCallback(() => {
        const next = !(isControlled ? controlledActive! : internalActive);

        if (!isControlled) {
            setInternalActive(next);
        }

        onToggle?.(next);
    }, [isControlled, controlledActive, internalActive, onToggle]);

    if (isNullOrEmpty(caption) && isNullish(icon)) {
        warnInDevelopment("[ToggleButton] No content provided: set caption or icon");

        return null;
    }

    const isActive = isControlled ? controlledActive! : internalActive;

    const iconOnly = isNotNullish(icon) && isNullOrEmpty(caption);

    const elClassName = getClassName([
        "bbr-toggle-button",
        "button",
        className,
        `is-${style}`,
        getSizeClassName(size),
        isActive ? "is-active" : "",
        outlined && !isActive ? "is-outlined" : "",
        rounded ? "is-rounded" : "",
        iconOnly ? "bbr-toggle-button--icon-only" : "",
    ]);

    const dataAttributes = mapDataAttributes(data);

    let content: ReactNode = caption;

    if (isNotNullish(icon)) {
        const iconClassName = iconOnly
            ? icon.className
            : getClassName([
                icon.className,
                icon.position === ElementPosition.Right
                    ? "bbr-icon--right"
                    : "bbr-icon--left"
            ]);

        const iconElement = (
            <Icon
                {...icon}

                className={iconClassName}
            />
        );

        content = icon.position === ElementPosition.Right
            ? <>
                {caption}
                {iconElement}
              </>
            : <>
                {iconElement}
                {caption}
              </>;
    }

    return (
        <button
            {...dataAttributes}

            type="button"
            title={title}
            onClick={onClick}
            disabled={disabled}
            tabIndex={tabIndex}
            aria-pressed={isActive}
            className={elClassName}
        >
            {content}
        </button>
    );
};

/**
 * ToggleButton component.
 * Solid when active, outlined when inactive (if `outlined` is set)
 *
 * Props written inline in JSX must set `caption` or `icon` — such props do not compile.
 * A props object without both renders nothing and warns in development
 */
const ToggleButton = <TProps extends ToggleButtonProps>(
    props: TProps & ToggleButtonContentRequirement<TProps>
): ReactNode =>
    ToggleButtonView(props);

export default ToggleButton;
