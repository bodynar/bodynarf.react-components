import { forwardRef } from "react";

import { ElementSize, LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { FileUploadProps } from "../..";
import FileUploadField from "../field";

/** Props of the file upload with a label */
type FileUploadWithLabelProps = Omit<FileUploadProps, "label"> & LabeledElement;

/** File upload with a describing label */
const FileUploadWithLabel = forwardRef<HTMLInputElement, FileUploadWithLabelProps>(function FileUploadWithLabel({ id, size = ElementSize.Normal, label, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <ComponentWithLabel
            size={size}
            label={label}
            id={elementId}
        >
            <FileUploadField
                {...props}

                ref={ref}
                size={size}
                id={elementId}
            />
        </ComponentWithLabel>
    );
});

export default FileUploadWithLabel;
