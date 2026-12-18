import type { FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeClassName, mapDataAttributes, warnInDevelopment } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { IconProps } from "../types";

/**
 * Icon component. Based on bootstrap icons.
 * With `onClick` the icon is a real `<button>`: it is reached by Tab, activated by Enter / Space and
 * is not hidden from assistive technology
 */
const Icon: FC<IconProps> = ({
    name,
    size = ElementSize.Normal,
    ariaHidden,

    className,
    title,
    data,
    onClick,
    ariaLabel
}) => {
    const isInteractive = !isNullish(onClick);

    // A control must be announced: the `title` names it when `ariaLabel` is not set
    const label = ariaLabel ?? (isInteractive ? title : undefined);

    // A named icon carries a meaning: it is shown to assistive technology unless hidden on purpose
    const isHidden = isInteractive ? false : (ariaHidden ?? isNullish(ariaLabel));

    if (isInteractive && isNullish(label)) {
        warnInDevelopment(`[Icon] The clickable icon "${name}" has no accessible name: set ariaLabel or title`);
    }

    const classNames = getClassName([
        "bbr-icon",
        "bi",
        `bi-${name}`,
        className,
        getSizeClassName(size),
        isNullish(onClick) ? undefined : "is-clickable"
    ]);

    const dataAttributes = mapDataAttributes(data);

    if (isInteractive) {
        return (
            <button
                {...dataAttributes}

                type="button"
                title={title}
                onClick={onClick}
                aria-label={label}
                className={classNames}
            />
        );
    }

    return (
        <i
            {...dataAttributes}

            title={title}
            aria-label={label}
            aria-hidden={isHidden}
            className={classNames}
            role={label ? "img" : undefined}
        />
    );
};

export default Icon;
