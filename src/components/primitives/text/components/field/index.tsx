import { type ChangeEvent, forwardRef, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import { renderControlWithAddons } from "@bbr/internalComponent/renderAddon";

import type { TextProps } from "../../types";

/** Props of the text field: everything of {@link TextProps} but the label, which the router renders */
export type TextFieldProps = Omit<TextProps, "label"> & {
    /** Identifier of the input: the label and the hint refer to it */
    id: string;
};

/** Textual input: the `<input>` with its addons and messages */
const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
    (
        {
            onValueChange = emptyFn,
            readonly,
            disabled,
            defaultValue,
            value,
            validationState,
            name,
            id,
            required,
            size = ElementSize.Normal,
            style,
            rounded = false,
            loading = false,
            autoFocus = false,
            placeholder,
            autoComplete,
            pattern,
            inputMode,
            onBlur,
            onFocus,
            onKeyDown,
            onKeyUp,

            className,
            title,
            data,
            hint,
            addonLeft,
            addonRight
        },
        ref
    ) => {
        const inputName = name ?? id;

        const [shownValue, setValue] = useControllableState<string>({ value, defaultValue, onValueChange });

        const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value), [setValue]);

        const elClassName = getClassName([
            className,
            getSizeClassName(size, ElementSize.Normal),
            rounded ? "is-rounded" : "",
            getStyleClassName(style, validationState),
            "input"
        ]);

        const inputContainerClassName = getClassName([
            "control",
            loading ? "is-loading" : "",
            isNotNullish(addonLeft) || isNotNullish(addonRight) ? "is-expanded" : ""
        ]);

        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

        return (
            <>
                {renderControlWithAddons(
                    <div className={inputContainerClassName}>
                        <input
                            {...dataAttributes}
                            {...fieldAriaAttributes}

                            id={id}
                            ref={ref}
                            type="text"
                            title={title}
                            onBlur={onBlur}
                            name={inputName}
                            onKeyUp={onKeyUp}
                            onFocus={onFocus}
                            pattern={pattern}
                            readOnly={readonly}
                            required={required}
                            disabled={disabled}
                            onChange={onChange}
                            onKeyDown={onKeyDown}
                            inputMode={inputMode}
                            autoFocus={autoFocus}
                            className={elClassName}
                            value={shownValue ?? ""}
                            placeholder={placeholder}
                            autoComplete={autoComplete}
                        />
                    </div>,
                    addonLeft,
                    addonRight
                )}
                <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
            </>
        );
    }
);

TextField.displayName = "TextField";

export default TextField;
