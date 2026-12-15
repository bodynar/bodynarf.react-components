import { ChangeEvent, forwardRef, useCallback, useState } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import Icon from "@bbr/components/icon";
import InternalHint from "@bbr/internalComponent/hint";

import { PasswordProps } from "../..";

const PasswordWithoutLabel = forwardRef<HTMLInputElement, PasswordProps>(({
    defaultValue, value,
    onValueChange = emptyFn, disabled, validationState,
    name, id, required,
    size = ElementSize.Normal, style,
    rounded = false, loading = false, autoFocus = false,
    placeholder,
    autoComplete, pattern, inputMode,
    canShowPassword = false, showPasswordIconTitle = "Show password",
    onBlur, onFocus,
    onKeyDown, onKeyUp,

    className, title, data,
    hint,
    addonLeft, addonRight,
}, ref) => {
    const elementId = useStableId(id);
    const inputName = name ?? elementId;

    const [shownValue, setValue] = useControllableState<string>({ value, defaultValue, onValueChange });
    const [contentIsHidden, setContentIsHidden] = useState(true);

    const onChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value),
        [setValue]
    );

    const onIconClick = useCallback(() => setContentIsHidden(state => !state), [setContentIsHidden]);

    const elSizeClassName = size === ElementSize.Normal ? "" : "is-{0}".format(size);
    const elClassName = getClassName([
        "bbr-password",
        className,
        elSizeClassName,
        rounded ? "is-rounded" : "",
        getStyleClassName(style, validationState),
        "input",
    ]);

    const hasAddons = isNotNullish(addonLeft) || isNotNullish(addonRight);

    const containerClassName = getClassName([
        "control",
        "bbr-input",
        loading ? "is-loading" : "",
        canShowPassword ? "has-icons-right" : "",
        "bbr-password__wrapper",
        hasAddons ? "is-expanded" : "",
    ]);

    const dataAttributes = mapDataAttributes(data);
    const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

    return (
        <div
            className="bbr-field field"
        >
            {renderControlWithAddons(
                <div className={containerClassName}>
                    <input
                        {...dataAttributes}
                        {...fieldAriaAttributes}

                        ref={ref}
                        title={title}
                        id={elementId}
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
                    {!!canShowPassword && !loading &&
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={onIconClick}
                            title={showPasswordIconTitle}
                            aria-pressed={!contentIsHidden}
                            aria-label={showPasswordIconTitle}
                            className={`icon is-right ${elSizeClassName} bbr-password__toggle`}
                        >
                            <Icon
                                size={size}
                                name={contentIsHidden ? "eye" : "eye-slash"}
                            />
                        </button>
                    }
                </div>,
                addonLeft,
                addonRight
            )}
            <InternalHint
                hint={hint}
                id={getFieldHintId(elementId)}
                validationState={validationState}
            />
        </div>
    );
});

PasswordWithoutLabel.displayName = "PasswordWithoutLabel";

export default PasswordWithoutLabel;
