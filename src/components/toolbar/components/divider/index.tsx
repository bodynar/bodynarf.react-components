import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import { ToolbarDividerProps } from "../..";

/**
 * Toolbar divider sub-component.
 * A vertical line in a horizontal toolbar, a horizontal one in a vertical toolbar
 */
const ToolbarDivider: FC<ToolbarDividerProps> = ({
    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-toolbar__divider",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            role="separator"
            className={elClassName}
        />
    );
};

export default ToolbarDivider;
