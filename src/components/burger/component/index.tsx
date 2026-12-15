import { FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { BurgerProps } from "..";

/** «Burger ↔ cross» toggle button: the Bulma `navbar-burger` with the `is-active` class when opened */
const Burger: FC<BurgerProps> = ({
    opened = false,
    size,
    ariaLabel,

    onClick,

    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-burger",
        "navbar-burger",
        getSizeClassName(size),
        opened ? "is-active" : "",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    // A title names the button by itself; the default caption is for a burger without one
    const label = ariaLabel ?? (isNullish(title) ? "Menu" : undefined);

    return (
        <button
            {...dataAttributes}

            type="button"
            title={title}
            onClick={onClick}
            aria-label={label}
            aria-expanded={opened}
            className={elClassName}
        >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
        </button>
    );
};

export default Burger;
