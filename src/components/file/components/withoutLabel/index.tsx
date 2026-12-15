import { forwardRef } from "react";

import { LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";

import { FileUploadProps } from "../..";
import FileUploadField from "../field";

/** Props of the file upload without a label */
type FileUploadWithoutLabelProps = Omit<FileUploadProps, "label"> & Partial<LabeledElement>;

/** File upload without a label */
const FileUploadWithoutLabel = forwardRef<HTMLInputElement, FileUploadWithoutLabelProps>(function FileUploadWithoutLabel({ id, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <FileUploadField
            {...props}

            ref={ref}
            id={elementId}
        />
    );
});

export default FileUploadWithoutLabel;
