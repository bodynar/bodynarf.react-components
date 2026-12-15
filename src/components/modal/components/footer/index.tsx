import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { useIsomorphicLayoutEffect } from "@bbr/hooks";
import { mapDataAttributes } from "@bbr/utils";

import { ModalWrapperFooterProps } from "../..";
import { useModalWrapperContext } from "../../component/context";

/** ModalWrapper footer section with action buttons */
const ModalWrapperFooter: FC<ModalWrapperFooterProps> = ({
    children,
    className, title, data,
}) => {
    const context = useModalWrapperContext();

    // A footer nested deeper than the direct children is recognized by this call
    useIsomorphicLayoutEffect(() => context?.registerSlot("footer"), [context]);

    const elClassName = getClassName([
        "modal-card-foot",
        "bbr-modal__footer",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <footer
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {children}
        </footer>
    );
};

export default ModalWrapperFooter;
