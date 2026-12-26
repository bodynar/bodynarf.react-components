import {
    type ChangeEvent,
    Children,
    type DragEvent,
    forwardRef,
    type ForwardRefExoticComponent,
    isValidElement,
    type MouseEvent,
    type ReactNode,
    type RefAttributes,
    useRef,
    useState
} from "react";

import { emptyFn, getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import {
    getFieldAriaAttributes,
    getFieldHintId,
    getClickableElementProps,
    getSizeClassName,
    getStyleClassName,
    isFileAccepted,
    mapDataAttributes,
    tokenizeFileAccept
} from "@bbr/utils";
import { useElementRef, useStableId } from "@bbr/hooks";
import Icon from "@bbr/components/icon";
import InternalHint from "@bbr/components/primitives/internal/hint";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { DropzoneAcceptProps, DropzoneDragState, DropzoneIdleProps, DropzoneProps, DropzoneRejectProps } from "../types";
import DropzoneAccept from "../components/accept";
import DropzoneIdle from "../components/idle";
import DropzoneReject from "../components/reject";

/** Default icon shown inside the drop area. */
const DEFAULT_ICON_NAME = "cloud-arrow-up";

/** Default main text shown inside the drop area. */
const DEFAULT_TEXT = "Drop files here or click to browse";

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

    const fileItems = Array.from(dataTransfer.items).filter(({ kind }) => kind === "file");

    if (fileItems.length === 0) {
        return "idle";
    }

    // The file name is not available during a drag
    const allAccepted = fileItems.every(({ type }) => isFileAccepted(type, "", tokens));

    return allAccepted ? "accept" : "reject";
};

/**
 * Split the files into those that match the accept tokens and the rest
 *
 * @param fileList - Native file list (from the input change or a drop)
 * @param tokens - Tokens from `tokenizeFileAccept`. Empty array means "accept everything"
 */
const splitByAccept = (fileList: FileList, tokens: string[]): { accepted: File[]; rejected: File[] } => {
    const accepted: File[] = [];
    const rejected: File[] = [];

    for (const file of Array.from(fileList)) {
        (isFileAccepted(file.type, file.name, tokens) ? accepted : rejected).push(file);
    }

    return { accepted, rejected };
};

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/**
 * Dropzone component for collecting files via drag-and-drop or click.
 * The zone is a button for the keyboard and assistive technology: Enter and Space open the file dialog
 */
const Dropzone: ForwardRefExoticComponent<DropzoneProps & RefAttributes<HTMLDivElement>> = forwardRef<HTMLDivElement, DropzoneProps>(
    function Dropzone(props, ref) {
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
            onReject = emptyFn,

            validationState,

            className,
            title,
            data,
            hint
        } = props;

        const [dragState, setDragState] = useState<DropzoneDragState>("idle");
        const dragCounterRef = useRef(0);
        const inputRef = useElementRef<HTMLInputElement>();
        const elementId = useStableId(id);

        const tokens = tokenizeFileAccept(accept);
        const inputName = name ?? elementId;
        // The hidden input has an id of its own: the same one would duplicate the id of the zone
        const inputId = `${elementId}-input`;
        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

        // `role="button"`, a place in the Tab order and the Enter / Space activation through a click on the zone
        const { role, tabIndex, onKeyDown, "aria-disabled": ariaDisabled } = getClickableElementProps<HTMLDivElement>({ disabled });

        const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
            const fileList = event.target.files;

            if (isNullish(fileList) || fileList.length === 0) {
                return;
            }

            const { accepted, rejected } = splitByAccept(fileList, tokens);

            // Files beyond the first one are refused as well when only one can be taken
            const value = multiple ? accepted : accepted.slice(0, 1);

            // Allow the same file to be picked again, including after a rejection.
            event.target.value = "";
            onReject([...rejected, ...accepted.slice(value.length)]);

            if (value.length === 0) {
                return;
            }

            onValueChange(value);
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

            const { accepted, rejected } = splitByAccept(fileList, tokens);

            // Files beyond the first one are refused as well when only one can be taken
            const value = multiple ? accepted : accepted.slice(0, 1);

            onReject([...rejected, ...accepted.slice(value.length)]);

            if (value.length === 0) {
                return;
            }

            onValueChange(value);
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
            className
        ]);

        let idleContent: ReactNode = null;
        let acceptContent: ReactNode = null;
        let rejectContent: ReactNode = null;

        Children.forEach(children, (child) => {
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
                <Icon size={size} name={DEFAULT_ICON_NAME} />
                <span className="bbr-dropzone__text">{text ?? DEFAULT_TEXT}</span>
                {isNotNullish(description) ? <span className="bbr-dropzone__description">{description}</span> : null}
            </>
        );

        const content =
            dragState === "accept"
                ? (acceptContent ?? defaultContent)
                : dragState === "reject"
                  ? (rejectContent ?? defaultContent)
                  : (idleContent ?? defaultContent);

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
                <InternalHint hint={hint} id={getFieldHintId(elementId)} validationState={validationState} />
            </>
        );
    }
);

export default Dropzone;
