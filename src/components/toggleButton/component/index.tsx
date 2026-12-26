import { type ReactNode, useCallback, useState, type FC } from "react";

import { isNullOrEmpty, isNotNullish, isNullish, getClassName } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import { getButtonStyleClassName, getSizeClassName, mapDataAttributes, warnInDevelopment } from "@bbr/utils";
import { ButtonStyle } from "@bbr/components/button";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { ToggleButtonContentRequirement, ToggleButtonProps } from "../types";

/**
 * ToggleButton view: requires `caption` or `icon`, an empty one renders nothing.
 * Solid when active, outlined when inactive (if `outlined` is set), pale when `light` is set
 * @see ToggleButton
 */
const ToggleButtonView: FC<ToggleButtonProps> = (props) => {
    const {
        caption,
        icon,
        active: controlledActive,
        defaultActive = false,
        onToggle,
        style = ButtonStyle.Primary,
        size,
        light = false,
        outlined = false,
        rounded = false,
        isLoading = false,
        static: isStatic = false,
        disabled = false,
        tabIndex,
        role,

        className,
        title,
        data
    } = props;

    const isControlled = isNotNullish(controlledActive);
    const [internalActive, setInternalActive] = useState<boolean>(defaultActive);

    const onClick = useCallback(() => {
        // A locked button is rendered as disabled, so a real click does not reach it;
        // a called handler changes nothing either
        if (isLoading || isStatic) {
            return;
        }

        const next = !(isControlled ? controlledActive! : internalActive);

        if (!isControlled) {
            setInternalActive(next);
        }

        onToggle?.(next);
    }, [isLoading, isStatic, isControlled, controlledActive, internalActive, onToggle]);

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
        getButtonStyleClassName(style),
        light ? "is-light" : "",
        getSizeClassName(size),
        isActive ? "is-active" : "",
        outlined && !isActive ? "is-outlined" : "",
        rounded ? "is-rounded" : "",
        isLoading ? "is-loading" : "",
        isStatic ? "is-static" : "",
        !disabled && (isLoading || isStatic) ? "bbr-toggle-button--locked" : "",
        iconOnly ? "bbr-toggle-button--icon-only" : ""
    ]);

    const dataAttributes = mapDataAttributes(data);

    let content: ReactNode = caption;

    if (isNotNullish(icon)) {
        const iconClassName = iconOnly
            ? icon.className
            : getClassName([icon.className, icon.position === ElementPosition.Right ? "bbr-icon--right" : "bbr-icon--left"]);

        const iconElement = (
            <Icon
                {...icon}

                className={iconClassName}
            />
        );

        content =
            icon.position === ElementPosition.Right ? (
                <>
                    {caption}
                    {iconElement}
                </>
            ) : (
                <>
                    {iconElement}
                    {caption}
                </>
            );
    }

    return (
        <button
            {...dataAttributes}

            role={role}
            type="button"
            title={title}
            onClick={onClick}
            tabIndex={tabIndex}
            className={elClassName}
            aria-checked={role === "radio" ? isActive : undefined}
            aria-pressed={role === "radio" ? undefined : isActive}

            aria-busy={isLoading || undefined}
            disabled={disabled || isLoading || isStatic}
        >
            {content}
        </button>
    );
};

/**
 * ToggleButton component.
 * Solid when active, outlined when inactive (if `outlined` is set), pale when `light` is set.
 * A button with `isLoading` or `static` takes no input: see the props
 *
 * Props written inline in JSX must set `caption` or `icon` — such props do not compile.
 * A props object without both renders nothing and warns in development
 */
const ToggleButton = <TProps extends ToggleButtonProps>(props: TProps & ToggleButtonContentRequirement<TProps>) => ToggleButtonView(props);

export default ToggleButton;
