import { type FC, type KeyboardEvent, useCallback, useRef, useState } from "react";

import { getClassName, isNotNullOrEmpty } from "@bodynarf/utils";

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
    addable = true,
    removable = true,
    disabled = false,
    confirmKeys = DEFAULT_CONFIRM_KEYS,
    maxTags,
    onChange,
    tagConfig,

    className,
    title,
    data
}) => {
    const [inputValue, setInputValue] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    const addTag = useCallback(
        (raw: string) => {
            const trimmed = raw.trim().replace(/,$/, "");

            if (!isNotNullOrEmpty(trimmed)) {
                return;
            }

            if (value.includes(trimmed)) {
                return;
            }

            if (maxTags !== undefined && value.length >= maxTags) {
                return;
            }

            onChange([...value, trimmed]);
            setInputValue("");
        },
        [value, maxTags, onChange]
    );

    const removeTag = useCallback(
        (tag: string) => {
            if (!removable || disabled) {
                return;
            }
            onChange(value.filter((t) => t !== tag));
        },
        [value, removable, disabled, onChange]
    );

    const handleKeyDown = useCallback(
        (e: KeyboardEvent<HTMLInputElement>) => {
            if (confirmKeys.includes(e.key)) {
                e.preventDefault();
                addTag(inputValue);
            } else if (e.key === "Backspace" && inputValue === "" && value.length > 0) {
                removeTag(value[value.length - 1]);
            }
        },
        [confirmKeys, inputValue, value, addTag, removeTag]
    );

    const canAdd = addable && !disabled && (maxTags === undefined || value.length < maxTags);

    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName(["bbr-tag-group", "field", disabled ? "bbr-tag-group--disabled" : "", className]);

    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the click only moves the focus to the field inside, which is reached by Tab
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
            onClick={() => inputRef.current?.focus()}
        >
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
            {canAdd ? (
                <div className="control bbr-tag-group__input-control">
                    <input
                        type="text"
                        ref={inputRef}
                        value={inputValue}
                        disabled={disabled}
                        onKeyDown={handleKeyDown}
                        className="bbr-tag-group__input"
                        onBlur={() => addTag(inputValue)}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={value.length === 0 ? placeholder : ""}
                    />
                </div>
            ) : null}
        </div>
    );
};

export default TagGroup;
