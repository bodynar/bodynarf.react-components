import type { ReactNode } from "react";

import { getClassName, isNotNullish, isNotNullOrEmpty, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize, type InputAddon } from "@bbr/types";
import { getElementColorClassName, getSizeClassName } from "@bbr/utils";
import Button, { ButtonStyle } from "@bbr/components/button";
import Icon from "@bbr/components/icon";

import "./style.scss";

/**
 * Map an {@link ElementColor} to the matching {@link ButtonStyle} for a button addon.
 * @param color Optional element color. Falls back to {@link ButtonStyle.Default}.
 */
const colorToButtonStyle = (color?: ElementColor): ButtonStyle => {
    switch (color) {
        case ElementColor.Primary:
            return ButtonStyle.Primary;
        case ElementColor.Link:
            return ButtonStyle.Link;
        case ElementColor.Info:
            return ButtonStyle.Info;
        case ElementColor.Success:
            return ButtonStyle.Success;
        case ElementColor.Warning:
            return ButtonStyle.Warning;
        case ElementColor.Danger:
            return ButtonStyle.Danger;
        default:
            return ButtonStyle.Default;
    }
};

/**
 * Render a single {@link InputAddon} as a Bulma control (`<p class="control">`).
 *
 * - `text`  → static button with the text.
 * - `icon`  → static button wrapping the icon.
 * - `button`→ interactive {@link Button}; renders nothing when it has neither caption nor icon.
 *
 * @param addon Addon configuration.
 * @param size Size of the addon: the size of the field it is attached to.
 * @returns React node wrapped in `<p class="control">`, or `null` for a button addon without content.
 */
export const renderAddon = (addon: InputAddon, size: ElementSize = ElementSize.Normal): ReactNode => {
    const sizeClassName = getSizeClassName(size, ElementSize.Normal);

    if (addon.type === "button") {
        const handleClick = addon.onClick;

        const button = (
            <Button
                size={size}
                icon={addon.icon}
                title={addon.title}
                onClick={handleClick}
                caption={addon.caption}
                disabled={addon.disabled}
                className={addon.className}
                style={colorToButtonStyle(addon.style)}
            />
        );

        if (!isNotNullOrEmpty(addon.caption) && isNullish(addon.icon)) {
            // Without the content the button renders nothing, so the control is not rendered either
            return button;
        }

        return <p className="control">{button}</p>;
    }

    if (addon.type === "icon") {
        return (
            <p className="control">
                <a
                    title={addon.title}
                    className={getClassName(["button", "is-static", sizeClassName, addon.className, getElementColorClassName(addon.style)])}
                >
                    <Icon
                        name={addon.icon.name}

                        size={addon.icon.size}
                        className={addon.icon.className}
                    />
                </a>
            </p>
        );
    }

    return (
        <p className="control">
            <a
                title={addon.title}
                className={getClassName(["button", "is-static", sizeClassName, addon.className, getElementColorClassName(addon.style)])}
            >
                {addon.content}
            </a>
        </p>
    );
};

/**
 * Put a control between optional addons.
 *
 * When neither addon is provided, returns the control unchanged.
 * Otherwise wraps it in a Bulma `field has-addons` container with the addons on each side.
 * The control has to carry `is-expanded` itself: a field with plain content takes `FieldControl` instead
 *
 * @param control The control node (e.g. `<div class="control is-expanded">…</div>`).
 * @param addonLeft Optional addon rendered before the control.
 * @param addonRight Optional addon rendered after the control.
 * @param size Size of the addons: the size of the field. The normal one when omitted
 * @returns The control with the addons around it
 */
export const renderControlWithAddons = (
    control: ReactNode,
    addonLeft: InputAddon | undefined,
    addonRight: InputAddon | undefined,
    size: ElementSize = ElementSize.Normal
): ReactNode => {
    if (isNullish(addonLeft) && isNullish(addonRight)) {
        return control;
    }

    return (
        <div className="field has-addons">
            {isNotNullish(addonLeft) ? renderAddon(addonLeft, size) : null}
            {control}
            {isNotNullish(addonRight) ? renderAddon(addonRight, size) : null}
        </div>
    );
};
