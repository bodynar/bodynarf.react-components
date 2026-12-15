import { FC, useContext } from "react";

import { getClassName } from "@bodynarf/utils";

import Card from "@bbr/components/card";
import { useIsomorphicLayoutEffect } from "@bbr/hooks";

import { FloatingWindowBodyProps } from "../..";
import { FloatingWindowContext } from "../../component/context";

/** FloatingWindow.Body — the window content */
const FloatingWindowBody: FC<FloatingWindowBodyProps> = ({
    children,

    className, title, data,
}) => {
    const registerSlot = useContext(FloatingWindowContext)?.registerSlot;

    // A body nested into other elements is not found by the window: it tells about itself instead,
    // so that the rest of the content is not wrapped into a second body
    useIsomorphicLayoutEffect(() => {
        registerSlot?.("body", true);

        return () => registerSlot?.("body", false);
    }, [registerSlot]);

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
