import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import { FloatingWindowHeaderProps } from "../..";

/** FloatingWindow.Header — the window header, the drag handle by default */
const FloatingWindowHeader: FC<FloatingWindowHeaderProps> = ({
    children,

    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-floating-window__header",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <header
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {children}
        </header>
    );
};

export default FloatingWindowHeader;
