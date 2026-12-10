import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "./style.scss";

import { ToolbarProps } from "..";

/**
 * Toolbar component.
 * Lays out heterogeneous controls in a row (or a column) with a gap between them
 */
const Toolbar: FC<ToolbarProps> = ({
    children,

    orientation = "horizontal",
    variant = "default",
    withBorder = false,
    size,

    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-toolbar",
        `bbr-toolbar--${orientation}`,
        variant === "boxed" ? "bbr-toolbar--boxed" : "",
        withBorder ? "bbr-toolbar--with-border" : "",
        getSizeClassName(size),
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            role="toolbar"
            className={elClassName}
            aria-orientation={orientation}
        >
            {children}
        </div>
    );
};

export default Toolbar;
