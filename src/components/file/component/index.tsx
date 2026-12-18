import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { FileUploadProps } from "../types";
import FileUploadField from "../components/field";

/** File upload component */
const FileUpload = createFieldRouter<FileUploadProps, HTMLInputElement>(FileUploadField, "FileUpload");

export default FileUpload;
