import { type ClipboardEvent, type FC, type KeyboardEvent, useRef, useState } from "react";

import { getClassName, isNotNullOrEmpty } from "@bodynarf/utils";

import { useStableId } from "@bbr/hooks";
import { ElementColor, ElementSize } from "@bbr/types";
import { mapDataAttributes } from "@bbr/utils";
import Tag from "@bbr/components/tag";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { TagGroupProps } from "../types";

const DEFAULT_CONFIRM_KEYS = ["Enter", ","];

/** Editable list of tags */
const TagGroup: FC<TagGroupProps> = ({
    value,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color = ElementColor.Primary,
    style,
    size = ElementSize.Normal,
    placeholder = "Add tag…",
    confirmKeys = DEFAULT_CONFIRM_KEYS,
    maxTags,
    label,
    id,
    name,
    addable = true,
    removable = true,
    disabled = false,

    onChange,
    onReject,

    tagConfig,
    className,
    title,
    data
}) => {
    const [inputValue, setInputValue] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    const fieldId = useStableId(id);

    // The list is full: the field stays mounted to keep the focus and returns when a tag is deleted
    const hasField = addable && !disabled;
    const isFull = hasField && maxTags !== undefined && value.length >= maxTags;

    const addTags = (tags: string[]): boolean => {
        const room = maxTags === undefined ? tags.length : maxTags - value.length;
        const canAdd = addable && !disabled && room > 0;
        const accepted: string[] = [];

        for (const raw of tags) {
            const tag = raw.trim().replace(/,$/, "");

            if (!isNotNullOrEmpty(tag)) {
                continue;
            }

            if (!canAdd || accepted.length >= room || value.includes(tag) || accepted.includes(tag)) {
                onReject?.(tag);
                continue;
            }

            accepted.push(tag);
        }

        if (accepted.length === 0) {
            return false;
        }

        onChange([...value, ...accepted]);

        return true;
    };

    const removeTag = (tag: string): void => {
        if (!removable || disabled) {
            return;
        }

        onChange(value.filter((t) => t !== tag));
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
        // The Enter that confirms the choice of an input method does not add a tag: the word is not typed to the end yet
        if (e.nativeEvent.isComposing) {
            return;
        }

        if (confirmKeys.includes(e.key)) {
            e.preventDefault();

            if (addTags([inputValue])) {
                setInputValue("");
            }
        } else if (e.key === "Backspace" && inputValue === "" && value.length > 0) {
            removeTag(value[value.length - 1]!);
        }
    };

    const handlePaste = (event: ClipboardEvent<HTMLInputElement>): void => {
        const text = event.clipboardData.getData("text");

        // A pasted text does not pass the confirm keys: its commas divide it into tags the way the typed ones do
        if (!text.includes(",")) {
            return;
        }

        event.preventDefault();
        addTags(text.split(","));
    };

    const handleBlur = (): void => {
        if (addTags([inputValue])) {
            setInputValue("");
        }
    };

    const handleRootClick = (): void => {
        inputRef.current?.focus();
    };

    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName(["bbr-tag-group", "field", disabled ? "bbr-tag-group--disabled" : "", className]);

    const hasLabel = hasField && isNotNullOrEmpty(label);

    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the click only moves the focus to the field inside, which is reached by Tab
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
            onClick={hasField ? handleRootClick : undefined}
        >
            {hasLabel ? (
                <label className="bbr-tag-group__label" htmlFor={fieldId}>
                    {label}
                </label>
            ) : null}

            {value.map((tag) => (
                <div
                    key={tag}

                    className="control"
                >
                    <Tag
                        {...tagConfig}

                        size={size}
                        content={tag}
                        style={style ?? color}
                        className="bbr-tag-group__tag"
                        onRemove={removable && !disabled ? () => removeTag(tag) : undefined}
                    />
                </div>
            ))}

            {hasField ? (
                <div
                    className={getClassName([
                        "control",
                        "bbr-tag-group__input-control",
                        isFull ? "bbr-tag-group__input-control--full" : ""
                    ])}
                >
                    <input
                        type="text"
                        id={fieldId}
                        ref={inputRef}
                        readOnly={isFull}
                        value={inputValue}
                        onBlur={handleBlur}
                        onPaste={handlePaste}
                        onKeyDown={handleKeyDown}
                        className="bbr-tag-group__input"
                        tabIndex={isFull ? -1 : undefined}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={value.length === 0 ? placeholder : ""}
                    />
                </div>
            ) : null}

            {isNotNullOrEmpty(name) ? (
                // The group in a form: the text field itself has no name, its text is not a tag until confirmed
                <input type="hidden" name={name} value={value.join(",")} disabled={disabled} />
            ) : null}
        </div>
    );
};

export default TagGroup;
