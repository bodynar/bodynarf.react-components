import { type PointerEvent as ReactPointerEvent, forwardRef, type ForwardRefExoticComponent, type RefAttributes } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useMergeRefs, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import FieldControl from "@bbr/internalComponent/fieldControl";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";
import Icon from "@bbr/components/icon";

import type { MaskInputProps } from "../types";
import { useMaskInput } from "./useMaskInput";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Keeps the focus in the field when the clear button is pressed */
const keepFocus = (event: ReactPointerEvent<HTMLButtonElement>): void => event.preventDefault();

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Text input that keeps the entered characters within a mask. `ref` points at the `<input>` element */
const MaskInput: ForwardRefExoticComponent<MaskInputProps & RefAttributes<HTMLInputElement>> = forwardRef<HTMLInputElement, MaskInputProps>(
    (
        {
            defaultValue,
            value,
            onValueChange,
            validationState,
            name,
            id,
            required,
            style,
            size = ElementSize.Normal,
            readonly = false,
            disabled = false,
            rounded = false,
            loading = false,
            autoFocus = false,
            label,
            placeholder,
            autoComplete,
            pattern,
            inputMode,
            onBlur,
            onFocus,
            onKeyDown,
            onKeyUp,
            mask,
            tokens,
            transform,
            modify,
            clearable = false,
            clearTitle = "Clear",
            onRawValueChange,

            className,
            title,
            data,
            hint,
            addonLeft,
            addonRight
        },
        ref
    ) => {
        const elementId = useStableId(id);

        const { inputRef, text, onChange, onClear, onCompositionStart, onCompositionEnd } = useMaskInput({
            defaultValue,
            value,
            mask,
            modify,
            onRawValueChange,
            onValueChange,
            tokens,
            transform
        });

        const mergedRef = useMergeRefs([ref, inputRef]);

        const inputName = name ?? elementId;

        const sizeClassName = getSizeClassName(size, ElementSize.Normal);
        const showClear = clearable && text !== "" && !disabled && !readonly && !loading;

        const inputClassName = getClassName([
            className,
            sizeClassName,
            rounded ? "is-rounded" : "",
            getStyleClassName(style, validationState),
            "input",
            "bbr-mask-input__input"
        ]);

        const controlClassName = getClassName([loading ? "is-loading" : "", showClear ? "has-icons-right" : ""]);

        const clearClassName = getClassName(["icon", "is-right", sizeClassName, "bbr-mask-input__clear"]);
        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

        const field = (
            <>
                <FieldControl size={size} addonLeft={addonLeft} addonRight={addonRight} className={controlClassName}>
                    <input
                        {...dataAttributes}
                        {...fieldAriaAttributes}

                        type="text"
                        value={text}
                        title={title}
                        id={elementId}
                        onBlur={onBlur}
                        ref={mergedRef}
                        name={inputName}
                        pattern={pattern}
                        onFocus={onFocus}
                        onKeyUp={onKeyUp}
                        readOnly={readonly}
                        required={required}
                        disabled={disabled}
                        onChange={onChange}
                        inputMode={inputMode}
                        onKeyDown={onKeyDown}
                        autoFocus={autoFocus}
                        placeholder={placeholder}
                        className={inputClassName}
                        onCompositionEnd={onCompositionEnd}
                        autoComplete={autoComplete ?? "off"}
                        onCompositionStart={onCompositionStart}
                    />

                    {showClear ? (
                        <button
                            type="button"
                            onClick={onClear}
                            title={clearTitle}
                            aria-label={clearTitle}
                            onPointerDown={keepFocus}
                            className={clearClassName}
                        >
                            <Icon name="x-lg" size={size} />
                        </button>
                    ) : null}
                </FieldControl>
                <InternalHint hint={hint} id={getFieldHintId(elementId)} validationState={validationState} />
            </>
        );

        if (isNotNullish(label)) {
            return (
                <ComponentWithLabel size={size} label={label} id={elementId}>
                    {field}
                </ComponentWithLabel>
            );
        }

        return <div className="bbr-field field">{field}</div>;
    }
);

MaskInput.displayName = "MaskInput";

export default MaskInput;
