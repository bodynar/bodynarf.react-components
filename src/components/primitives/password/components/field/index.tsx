import { type ChangeEvent, forwardRef, useCallback, useState } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";
import InternalHint from "@bbr/internalComponent/hint";
import { renderControlWithAddons } from "@bbr/internalComponent/renderAddon";

import type { PasswordProps } from "../../types";

/** Props of the password field: everything of {@link PasswordProps} but the label, which the router renders */
export type PasswordFieldProps = Omit<PasswordProps, "label"> & {
    /** Identifier of the input: the label and the hint refer to it */
    id: string;
};

/** Password input: the `<input>`, the button that reveals the value, its addons and messages */
const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
    (
        {
            defaultValue,
            value,
            onValueChange = emptyFn,
            validationState,
            name,
            id,
            required,
            size = ElementSize.Normal,
            style,
            rounded = false,
            loading = false,
            autoFocus = false,
            disabled = false,
            canShowPassword = false,
            placeholder,
            showPasswordIconTitle = "Show password",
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
        const [contentIsHidden, setContentIsHidden] = useState(true);

        const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value), [setValue]);

        const onIconClick = useCallback(() => setContentIsHidden((state) => !state), [setContentIsHidden]);

        const elSizeClassName = getSizeClassName(size, ElementSize.Normal);
        const elClassName = getClassName([
            "bbr-password",
            className,
            elSizeClassName,
            rounded ? "is-rounded" : "",
            getStyleClassName(style, validationState),
            "input"
        ]);

        const inputContainerClassName = getClassName([
            "control",
            loading ? "is-loading" : "",
            canShowPassword ? "has-icons-right" : "",
            "bbr-password__wrapper",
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
                            title={title}
                            onBlur={onBlur}
                            name={inputName}
                            onKeyUp={onKeyUp}
                            onFocus={onFocus}
                            pattern={pattern}
                            disabled={disabled}
                            required={required}
                            onChange={onChange}
                            onKeyDown={onKeyDown}
                            inputMode={inputMode}
                            autoFocus={autoFocus}
                            className={elClassName}
                            value={shownValue ?? ""}
                            placeholder={placeholder}
                            autoComplete={autoComplete}
                            type={contentIsHidden ? "password" : "text"}
                        />
                        {!!canShowPassword && !loading && (
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={onIconClick}
                                title={showPasswordIconTitle}
                                aria-pressed={!contentIsHidden}
                                aria-label={showPasswordIconTitle}
                                className={`icon is-right ${elSizeClassName} bbr-password__toggle`}
                            >
                                <Icon size={size} name={contentIsHidden ? "eye" : "eye-slash"} />
                            </button>
                        )}
                    </div>,
                    addonLeft,
                    addonRight
                )}
                <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
            </>
        );
    }
);

PasswordField.displayName = "PasswordField";

export default PasswordField;
