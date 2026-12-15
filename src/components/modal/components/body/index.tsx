import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import { ModalWrapperBodyProps } from "../..";

/** Classes of the body section. The modal gives them to the body it creates around free content */
export const modalBodyClassName = "modal-card-body bbr-modal__body";

/** ModalWrapper scrollable body section */
const ModalWrapperBody: FC<ModalWrapperBodyProps> = ({
    children,
    className, title, data,
}) => {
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
