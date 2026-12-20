import { type ChangeEvent, forwardRef, useCallback, useState } from "react";

import { emptyFn, getClassName, isNotNullish, type Optional } from "@bodynarf/utils";

import { ElementSize, ElementPosition } from "@bbr/types";
import {
    getFieldAriaAttributes,
    getFieldHintId,
    getSizeClassName,
    getStyleClassName,
    isFileAccepted,
    mapDataAttributes,
    tokenizeFileAccept,
    warnInDevelopment
} from "@bbr/utils";
import { useElementRef, useMergeRefs } from "@bbr/hooks";
import Icon from "@bbr/components/icon";
import InternalHint from "@bbr/components/primitives/internal/hint";

import type { FileUploadProps } from "../../types";
import { getButtonCaption } from "../../utils";

/** Props of the file upload field: everything of {@link FileUploadProps} but the label, which the wrapper renders */
export type FileUploadFieldProps = Omit<FileUploadProps, "label"> & {
    /** Identifier of the input: the label and the hint refer to it */
    id: string;
};

/**
 * File upload field: the input, the upload button and the name of the selected file.
 * The boxed style cannot be combined with the right alignment: such props do not compile,
 * and an invalid combination at runtime renders nothing and warns in development
 */
const FileUploadField = forwardRef<HTMLInputElement, FileUploadFieldProps>(function FileUploadField(props, ref) {
    const {
        onValueChange = emptyFn,
        placeholder,
        fileSelectedCaption,
        name,
        disabled = false,
        size = ElementSize.Normal,
        style,
        displayFileName = true,
        boxed = false,
        alignment = ElementPosition.Left,
        clearSelectionTitle = "Remove file selection",
        accept,
        id,
        required,
        autoFocus,
        onFocus,

        validationState,

        className,
        title,
        data,
        hint
    } = props;

    const [selectedFileName, setSelectedFileName] = useState<Optional<string>>(undefined);
    const inputRef = useElementRef<HTMLInputElement>();
    const mergedRef = useMergeRefs<HTMLInputElement>([ref, inputRef]);

    const onChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const firstFile = event.target.files?.[0];

            // The dialog filter is only a hint for the browser: the picked file is checked here as well
            if (isNotNullish(firstFile) && !isFileAccepted(firstFile.type, firstFile.name, tokenizeFileAccept(accept))) {
                warnInDevelopment(`[FileUpload] File "${firstFile.name}" does not match the accept list "${accept}"`);

                event.target.value = "";
                onValueChange(undefined);
                setSelectedFileName(undefined);

                return;
            }

            onValueChange(firstFile);

            // The name follows the field: some browsers empty it when the user cancels the dialog
            setSelectedFileName(firstFile?.name);
        },
        [onValueChange, accept]
    );

    const onClearClick = useCallback((): void => {
        if (isNotNullish(inputRef.current)) {
            inputRef.current.value = "";
        }

        onValueChange(undefined);
        setSelectedFileName(undefined);
    }, [onValueChange, inputRef]);

    if (boxed && alignment === ElementPosition.Right) {
        warnInDevelopment("[FileUpload] Boxed style cannot be used with the Right alignment");

        return null;
    }

    const elementName = name ?? id;

    const containerClassName = getClassName([
        // `bbr-fileUpload` is the old name of the root, kept for the styles of the application; it is removed in the next major version
        "bbr-file",
        "bbr-fileUpload",
        "file",
        displayFileName ? "has-name" : "",
        alignment === ElementPosition.Right ? "is-right" : "",
        boxed ? "is-boxed" : "",
        getStyleClassName(style, validationState),
        getSizeClassName(size),
        disabled ? "is-disabled" : "",
        className
    ]);

    const dataAttributes = mapDataAttributes(data);
    const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

    const hasSelectedFile = isNotNullish(selectedFileName);
    const shouldDisplayFileName = displayFileName && hasSelectedFile;
    // In the boxed style the name and the clear (×) button form one row under the button.
    // The row stands outside the label: a button must not be nested in a label.
    // The name is a second label of the input, so a click on it opens the dialog as in the row layout
    const isNameGrouped = boxed && shouldDisplayFileName;
    const buttonCaption = getButtonCaption({ placeholder, fileSelectedCaption, hasSelectedFile, displayFileName });
    const clearButton =
        hasSelectedFile && !disabled ? (
            <button
                type="button"
                onClick={onClearClick}
                className="file-clear"
                title={clearSelectionTitle}
                aria-label={clearSelectionTitle}
            >
                <Icon name="x-lg" size={size} />
            </button>
        ) : null;

    const fileNameElement = shouldDisplayFileName ? (
        isNameGrouped ? (
            <span className="file-name bbr-file__name-group" title={selectedFileName}>
                <label className="bbr-file__name-text" htmlFor={id}>
                    {selectedFileName}
                </label>
                {clearButton}
            </span>
        ) : (
            <span className="file-name" title={selectedFileName}>
                {selectedFileName}
            </span>
        )
    ) : null;

    return (
        <>
            <div className={containerClassName}>
                {alignment === ElementPosition.Right ? clearButton : null}
                <label className="file-label">
                    <input
                        {...dataAttributes}
                        {...fieldAriaAttributes}

                        id={id}
                        type="file"
                        title={title}
                        accept={accept}
                        ref={mergedRef}
                        onFocus={onFocus}
                        name={elementName}
                        required={required}
                        disabled={disabled}
                        onChange={onChange}
                        autoFocus={autoFocus}
                        className="file-input"
                    />
                    <span className="file-cta">
                        <span className="file-icon">
                            <Icon size={size} name="upload" />
                        </span>
                        <span className="file-label">{buttonCaption}</span>
                    </span>
                    {isNameGrouped ? null : fileNameElement}
                </label>
                {isNameGrouped ? fileNameElement : null}
                {alignment === ElementPosition.Left && !isNameGrouped ? clearButton : null}
            </div>
            <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
        </>
    );
});

export default FileUploadField;
