import { FC, useContext } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import { useIsomorphicLayoutEffect } from "@bbr/hooks";

import { FloatingWindowHeaderProps } from "../..";
import { FloatingWindowContext } from "../../component/context";

/** FloatingWindow.Header — the window header, the drag handle by default */
const FloatingWindowHeader: FC<FloatingWindowHeaderProps> = ({
    children,

    className, title, data,
}) => {
    const registerSlot = useContext(FloatingWindowContext)?.registerSlot;

    // A header nested into other elements is not found by the window: it tells about itself instead
    useIsomorphicLayoutEffect(() => {
        registerSlot?.("header", true);

        return () => registerSlot?.("header", false);
    }, [registerSlot]);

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
