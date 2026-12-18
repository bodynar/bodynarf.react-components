import { type ChangeEvent, forwardRef, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import { renderControlWithAddons } from "@bbr/internalComponent/renderAddon";

import type { MultilineProps } from "../../types";

/** Props of the multiline field: everything of {@link MultilineProps} but the label, which the router renders */
export type MultilineFieldProps = Omit<MultilineProps, "label"> & {
    /** Identifier of the textarea: the label and the hint refer to it */
    id: string;
};

/** Multiline textual input: the `<textarea>` with its addons and messages */
const MultilineField = forwardRef<HTMLTextAreaElement, MultilineFieldProps>(
    (
        {
            defaultValue,
            onValueChange = emptyFn,
            value,
            validationState,
            name,
            id,
            required,
            size = ElementSize.Normal,
            style,
            placeholder,
            readonly = false,
            disabled = false,
            loading = false,
            fixed = false,
            autoFocus = false,
            rows,
            autoComplete,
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

        const onChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => setValue(event.target.value), [setValue]);

        const elClassName = getClassName([
            className,
            getSizeClassName(size, ElementSize.Normal),
            getStyleClassName(style, validationState),
            "textarea",
            fixed ? "has-fixed-size" : ""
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
                        <textarea
                            {...dataAttributes}
                            {...fieldAriaAttributes}

                            id={id}
                            ref={ref}
                            rows={rows}
                            title={title}
                            onBlur={onBlur}
                            name={inputName}
                            onKeyUp={onKeyUp}
                            onFocus={onFocus}
                            disabled={disabled}
                            onChange={onChange}
                            required={required}
                            readOnly={readonly}
                            autoFocus={autoFocus}
                            onKeyDown={onKeyDown}
                            inputMode={inputMode}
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

MultilineField.displayName = "MultilineField";

export default MultilineField;
