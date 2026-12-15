import { createLabelRouter } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { FileUploadProps } from "../types";
import FileUploadWithoutLabel from "../components/withoutLabel";
import FileUploadWithLabel from "../components/withLabel";

/** File upload component */
const FileUpload = createLabelRouter<FileUploadProps, HTMLInputElement>(FileUploadWithoutLabel, FileUploadWithLabel, "FileUpload");

export default FileUpload;
