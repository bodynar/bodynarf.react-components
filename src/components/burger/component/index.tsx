import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "./style.scss";

import { BurgerProps } from "..";

/** «Burger ↔ cross» toggle button: the Bulma `navbar-burger` with the `is-active` class when opened */
const Burger: FC<BurgerProps> = ({
    opened = false,
    size,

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

    return (
        <button
            {...dataAttributes}

            type="button"
            title={title}
            onClick={onClick}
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
