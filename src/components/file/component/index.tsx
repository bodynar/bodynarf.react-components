import { type ForwardRefExoticComponent, type RefAttributes, forwardRef } from "react";

import { ElementPosition } from "@bbr/types";
import { warnInDevelopment } from "@bbr/utils";
import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { FileUploadProps } from "../types";
import FileUploadField from "../components/field";

const RoutedFileUpload = createFieldRouter<FileUploadProps, HTMLInputElement>(FileUploadField, "FileUploadField", {
    wrapperClassName: "bbr-field field"
});

/** Untyped callers can supply a combination excluded by the public union. */
const invalidLayout = ({ boxed, alignment }: Pick<FileUploadProps, "boxed" | "alignment">): boolean =>
    boxed === true && alignment === ElementPosition.Right;

/** File upload component. The ref points to the native file input. */
const FileUpload: ForwardRefExoticComponent<FileUploadProps & RefAttributes<HTMLInputElement>> = forwardRef<
    HTMLInputElement,
    FileUploadProps
>(function FileUpload(props, ref) {
    if (invalidLayout(props)) {
        warnInDevelopment("[FileUpload] Boxed style cannot be used with the Right alignment");

        return null;
    }

    return <RoutedFileUpload {...props} ref={ref} />;
});

export default FileUpload;
