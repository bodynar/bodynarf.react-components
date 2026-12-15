import { ChangeEvent, FC, useCallback, useRef, useState } from "react";

import { emptyFn, generateGuid, getClassName, isNotNullish, Optional } from "@bodynarf/utils";

import { ElementSize, ElementPosition } from "@bbr/types";
import { getSizeClassName, getStyleClassName, mapDataAttributes, warnInDevelopment } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import "./styles.scss";

import { FileUploadProps } from "..";

/**
 * Component for selecting files.
 * The boxed style cannot be combined with the right alignment: such props do not compile,
 * and an invalid combination at runtime renders nothing and warns in development
 */
const FileUpload: FC<FileUploadProps> = ({
    onValueChange = emptyFn,
    placeholder,
    name = generateGuid(),
    disabled = false,
    size = ElementSize.Normal, style,
    displayFileName = true, boxed = false,
    alignment = ElementPosition.Left,
    clearSelectionTitle = "Remove file selection",
    accept,

    className, title, data,
}) => {
    const [selectedFileName, setSelectedFileName] = useState<Optional<string>>(undefined);
    const inputRef = useRef<HTMLInputElement>(null);

    const onChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const firstFile = event.target.files?.[0];
            onValueChange(firstFile);

            if (displayFileName && isNotNullish(firstFile)) {
                const fileName = firstFile.name;

                setSelectedFileName(fileName);
            }
        },
        [displayFileName, onValueChange]
    );

    const onClearClick = useCallback(() => {
        inputRef.current!.value = "";

        onValueChange(undefined);
        setSelectedFileName(undefined);
    }, [onValueChange]);

    if (boxed && alignment === ElementPosition.Right) {
        warnInDevelopment("[FileUpload] Boxed style cannot be used with the Right alignment");

        return null;
    }

    const containerClassName = getClassName([
        "bbr-fileUpload",
        "file",
        displayFileName ? "has-name" : "",
        alignment === ElementPosition.Right ? "is-right" : "",
        boxed ? "is-boxed" : "",
        getStyleClassName(style),
        getSizeClassName(size),
        disabled ? "is-disabled" : "",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    const shouldDisplayFileName = displayFileName && isNotNullish(selectedFileName);
    const shouldDisplayClearButton = shouldDisplayFileName && !disabled;

    return (
        <div className={containerClassName}>
            {!!shouldDisplayClearButton && alignment === ElementPosition.Right
                &&
                <Icon
                    name="x-lg"
                    size={size}
                    className="file-clear"
                    onClick={onClearClick}
                    title={clearSelectionTitle}
                />
            }
            <label className="file-label">
                <input
                    {...dataAttributes}

                    id={name}
                    type="file"
                    name={name}
                    title={title}
                    ref={inputRef}
                    accept={accept}
                    disabled={disabled}
                    onChange={onChange}
                    className="file-input"
                    placeholder={placeholder}
                />
                <span className="file-cta">
                    <span className="file-icon">
                        <Icon
                            size={size}
                            name="upload"
                        />
                    </span>
                    <span className="file-label">
                        {placeholder}
                    </span>
                </span>
                {!!shouldDisplayFileName
                    &&
                    <span
                        className="file-name"
                        title={selectedFileName}
                    >
                        {selectedFileName}
                    </span>
                }
            </label>
            {!!shouldDisplayClearButton && alignment === ElementPosition.Left
                &&
                <Icon
                    name="x-lg"
                    size={size}
                    className="file-clear"
                    onClick={onClearClick}
                    title={clearSelectionTitle}
                />
            }
        </div>
    );
};

export default FileUpload;
