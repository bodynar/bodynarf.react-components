import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { useIsomorphicLayoutEffect } from "@bbr/hooks";
import { mapDataAttributes } from "@bbr/utils";

import { ModalWrapperHeaderProps } from "../..";
import { useModalWrapperContext } from "../../component/context";

/** ModalWrapper custom header section */
const ModalWrapperHeader: FC<ModalWrapperHeaderProps> = ({
    children,
    className, title, data,
}) => {
    const context = useModalWrapperContext();

    // A header nested deeper than the direct children is recognized by this call
    useIsomorphicLayoutEffect(() => context?.registerSlot("header"), [context]);

    const elClassName = getClassName([
        "modal-card-head",
        "bbr-modal__header",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <header
            {...dataAttributes}

            title={title}
            id={context?.headerId}
            className={elClassName}
        >
            {children}
            {context?.headerControls}
        </header>
    );
};

export default ModalWrapperHeader;
