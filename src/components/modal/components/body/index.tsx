import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { useIsomorphicLayoutEffect } from "@bbr/hooks";
import { mapDataAttributes } from "@bbr/utils";

import { ModalWrapperBodyProps } from "../..";
import { useModalWrapperContext } from "../../component/context";

/** Classes of the body section. The modal gives them to the body it creates around free content */
export const modalBodyClassName = "modal-card-body bbr-modal__body";

/** ModalWrapper scrollable body section */
const ModalWrapperBody: FC<ModalWrapperBodyProps> = ({
    children,
    className, title, data,
}) => {
    const context = useModalWrapperContext();

    // A body nested deeper than the direct children is recognized by this call
    useIsomorphicLayoutEffect(() => context?.registerSlot("body"), [context]);

    const elClassName = getClassName([
        modalBodyClassName,
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <section
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {children}
        </section>
    );
};

export default ModalWrapperBody;
