import {
    ChangeEvent,
    Children,
    DragEvent,
    forwardRef,
    isValidElement,
    MouseEvent,
    ReactNode,
    useRef,
    useState,
} from "react";

import { emptyFn, getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { getFieldAriaAttributes, getFieldHintId, getClickableElementProps, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import { useElementRef, useStableId } from "@bbr/hooks";
import Icon from "@bbr/components/icon";
import InternalHint from "@bbr/components/primitives/internal/hint";

import "../../../styles/tokens.scss";
import "./style.scss";

import {
    DropzoneAcceptProps,
    DropzoneDragState,
    DropzoneIdleProps,
    DropzoneProps,
    DropzoneRejectProps,
} from "..";
import DropzoneAccept from "../components/accept";
import DropzoneIdle from "../components/idle";
import DropzoneReject from "../components/reject";

/** Default icon shown inside the drop area. */
const DEFAULT_ICON_NAME = "cloud-arrow-up";

/** Default main text shown inside the drop area. */
const DEFAULT_TEXT = "Drop files here or click to browse";

/**
 * Split an `accept` attribute value into normalized lower-cased tokens.
 * @param accept Raw `accept` attribute value (e.g. `"image/*,.pdf"`).
 * @returns Array of lower-cased tokens, or an empty array when no filter is set.
 */
const tokenizeAccept = (accept?: string): string[] => {
    if (isNullish(accept)) {
        return [];
    }

    return accept
        .split(",")
        .map(token => token.trim().toLowerCase())
        .filter(token => token.length > 0);
};

/**
 * Check whether a file matches the given accept tokens.
 * @param mimeType File MIME type.
 * @param fileName File name, used by the extension tokens. An empty name means it is not known yet: during a drag.
 * @param tokens Normalized accept tokens from {@link tokenizeAccept}. Empty array means "accept everything".
 * @returns `false` only when the file is known not to match: during a drag the file name is empty,
 * so with extensions among the tokens the file is never rejected
 */
const matchesAccept = (mimeType: string, fileName: string, tokens: string[]): boolean => {
    if (tokens.length === 0) {
        return true;
    }

    const type = mimeType.toLowerCase();
    const name = fileName.toLowerCase();

    const matched = tokens.some(token => {
        if (token === "*/*" || token === "*") {
            return true;
        }

        if (token.endsWith("/*")) {
            return type.startsWith(token.slice(0, -1));
        }

        if (token.startsWith(".")) {
            return name.endsWith(token);
        }

        return type === token;
    });

    if (matched) {
        return true;
    }

    // The name is unknown during a drag, and a file with an allowed extension can have a type
    // of its own (`.pdf` is `application/pdf`): only the drop, where the name is known, rejects it
    return name === "" && tokens.some(token => token.startsWith("."));
};

/**
 * Resolve the drag state from the dragged items against the accept tokens.
 * @param dataTransfer Current drag event data transfer (may be null).
 * @param tokens Normalized accept tokens.
 * @returns `"accept"` when every dragged file matches, `"reject"` otherwise (or `"idle"` when there are no files).
 */
const resolveDragState = (dataTransfer: DataTransfer | null, tokens: string[]): DropzoneDragState => {
    if (isNullish(dataTransfer)) {
        return "idle";
    }

    const fileItems = Array
        .from(dataTransfer.items)
        .filter(({ kind }) => kind === "file");

    if (fileItems.length === 0) {
        return "idle";
    }

    // The file name is not available during a drag
    const allAccepted = fileItems.every(({ type }) => matchesAccept(type, "", tokens));

    return allAccepted ? "accept" : "reject";
};

/**
 * Collect accepted files from a file list, respecting the accept tokens.
 * The final check: the file names are known here.
 * @param fileList Native file list (from input change or drop).
 * @param tokens Normalized accept tokens. Empty array means "accept everything".
 */
const collectAccepted = (fileList: FileList, tokens: string[]): File[] => {
    const files = Array.from(fileList);

    if (tokens.length === 0) {
        return files;
    }

    return files.filter(({ type, name }) => matchesAccept(type, name, tokens));
};

/**
 * Dropzone component for collecting files via drag-and-drop or click.
 * The zone is a button for the keyboard and assistive technology: Enter and Space open the file dialog
 */
const Dropzone = forwardRef<HTMLDivElement, DropzoneProps>(function Dropzone(props, ref) {
    const {
        children,
        accept,
        id,
        disabled = false,
        size,
        style,
        name,
        multiple = false,
        text,
        description,
        onValueChange = emptyFn,

        validationState,

        className, title, data,
        hint,
    } = props;

    const [dragState, setDragState] = useState<DropzoneDragState>("idle");
    const dragCounterRef = useRef(0);
    const inputRef = useElementRef<HTMLInputElement>();
    const elementId = useStableId(id);

    const tokens = tokenizeAccept(accept);
    const inputName = name ?? elementId;
    // The hidden input has an id of its own: the same one would duplicate the id of the zone
    const inputId = `${elementId}-input`;
    const dataAttributes = mapDataAttributes(data);
    const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

    // `role="button"`, a place in the Tab order and the Enter / Space activation through a click on the zone
    const {
        role, tabIndex, onKeyDown, "aria-disabled": ariaDisabled,
    } = getClickableElementProps<HTMLDivElement>({ disabled });

    const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        const fileList = event.target.files;

        if (isNullish(fileList) || fileList.length === 0) {
            return;
        }

        const files = collectAccepted(fileList, tokens);

        if (files.length === 0) {
            return;
        }

        onValueChange(multiple ? files : files.slice(0, 1));

        event.target.value = "";
    };

    const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();

        if (disabled) {
            return;
        }

        dragCounterRef.current += 1;

        setDragState(resolveDragState(event.dataTransfer, tokens));
    };

    const onDragOver = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();

        if (disabled) {
            return;
        }

        setDragState(resolveDragState(event.dataTransfer, tokens));
    };

    const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();

        dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);

        if (dragCounterRef.current === 0) {
            setDragState("idle");
        }
    };

    const onDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();

        dragCounterRef.current = 0;
        setDragState("idle");

        if (disabled) {
            return;
        }

        const fileList = event.dataTransfer?.files;

        if (isNullish(fileList) || fileList.length === 0) {
            return;
        }

        const files = collectAccepted(fileList, tokens);

        if (files.length === 0) {
            return;
        }

        onValueChange(multiple ? files : files.slice(0, 1));
    };

    const onContainerClick = (event: MouseEvent<HTMLDivElement>) => {
        // ignore the bubbled click of the hidden input itself —
        // otherwise input.click() re-enters this handler in a loop
        // and the browser swallows the file dialog
        if (disabled || event.target === inputRef.current) {
            return;
        }

        inputRef.current?.click();
    };

    const containerClassName = getClassName([
        "bbr-dropzone",
        dragState === "accept" ? "is-drag-accept" : "",
        dragState === "reject" ? "is-drag-reject" : "",
        getSizeClassName(size),
        getStyleClassName(style, validationState),
        disabled ? "is-disabled" : "",
        className,
    ]);

    let idleContent: ReactNode = null;
    let acceptContent: ReactNode = null;
    let rejectContent: ReactNode = null;

    Children.forEach(children, child => {
        if (!isValidElement(child)) {
            return;
        }

        if (child.type === DropzoneIdle) {
            idleContent = (child.props as DropzoneIdleProps).children;
        } else if (child.type === DropzoneAccept) {
            acceptContent = (child.props as DropzoneAcceptProps).children;
        } else if (child.type === DropzoneReject) {
            rejectContent = (child.props as DropzoneRejectProps).children;
        }
    });

    const defaultContent = (
        <>
            <Icon
                size={size}
                name={DEFAULT_ICON_NAME}
            />
            <span className="bbr-dropzone__text">
                {text ?? DEFAULT_TEXT}
            </span>
            {isNotNullish(description)
                ? (
                    <span className="bbr-dropzone__description">
                        {description}
                    </span>
                )
                : null
            }
        </>
    );

    const content =
        dragState === "accept"
            ? acceptContent ?? defaultContent
            : dragState === "reject"
                ? rejectContent ?? defaultContent
                : idleContent ?? defaultContent;

    return (
        <>
            <div
                {...dataAttributes}
                {...fieldAriaAttributes}

                ref={ref}
                role={role}
                title={title}
                id={elementId}
                onDrop={onDrop}
                tabIndex={tabIndex}
                onKeyDown={onKeyDown}
                onDragOver={onDragOver}
                onDragEnter={onDragEnter}
                onDragLeave={onDragLeave}
                onClick={onContainerClick}
                aria-disabled={ariaDisabled}
                className={containerClassName}
            >
                {content}
                <input
                    type="file"

                    id={inputId}
                    ref={inputRef}
                    accept={accept}
                    name={inputName}
                    disabled={disabled}
                    multiple={multiple}
                    onChange={onInputChange}
                    className="bbr-dropzone__input"
                />
            </div>
            <InternalHint
                hint={hint}
                id={getFieldHintId(elementId)}
                validationState={validationState}
            />
        </>
    );
});

export default Dropzone;
