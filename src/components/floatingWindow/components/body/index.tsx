import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import Card from "@bbr/components/card";

import { FloatingWindowBodyProps } from "../..";

/** FloatingWindow.Body — the window content */
const FloatingWindowBody: FC<FloatingWindowBodyProps> = ({
    children,

    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-floating-window__body",
        className,
    ]);

    return (
        <Card.Body
            data={data}
            title={title}
            className={elClassName}
        >
            {children}
        </Card.Body>
    );
};

export default FloatingWindowBody;
