/** Text of the upload button while a file is selected and the name of the file is hidden */
export const DEFAULT_SELECTED_FILE_CAPTION = "Replace file";

/** What is known about the field when the text of its upload button is chosen */
type ButtonCaptionConfig = {
    /** Whether a file is selected now */
    hasSelectedFile: boolean;

    /** Whether the name of the selected file is shown next to the button */
    displayFileName: boolean;

    /** Text of the button while no file is selected */
    placeholder: string;

    /** Text of the button while a file is selected, set by the application */
    fileSelectedCaption?: string;
};

/**
 * Text of the upload button.
 * With the name of the file hidden the button tells that the next pick replaces the file;
 * with the name shown the button keeps its `placeholder` unless the caption of the selected file is set
 */
export const getButtonCaption = ({ hasSelectedFile, displayFileName, placeholder, fileSelectedCaption }: ButtonCaptionConfig): string => {
    if (!hasSelectedFile) {
        return placeholder;
    }

    return fileSelectedCaption ?? (displayFileName ? placeholder : DEFAULT_SELECTED_FILE_CAPTION);
};
