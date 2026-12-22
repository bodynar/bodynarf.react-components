import { type ChangeEvent, forwardRef, type ForwardRefExoticComponent, type RefAttributes, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";
import InternalHint from "@bbr/internalComponent/hint";

import "../../../../styles/tokens.scss";
import "./style.scss";

import type { SwitchProps } from "../types";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Switch/Toggle input component. `ref` points at the `<input>` element */
const Switch: ForwardRefExoticComponent<SwitchProps & RefAttributes<HTMLInputElement>> = forwardRef<HTMLInputElement, SwitchProps>(
    (
        {
            onValueChange = emptyFn,
            defaultValue,
            checked,
            label,
            name,
            id,
            required,
            size = ElementSize.Normal,
            style = ElementColor.Primary,
            disabled = false,
            rounded = false,
            outlined = false,
            thin = false,
            rtl = false,
            isFormLabel = false,
            autoFocus,
            onFocus,
            hint,
            validationState,

            className,
            data,
            title
        },
        ref
    ) => {
        const elementId = useStableId(id);

        const [shownChecked, setChecked] = useControllableState<boolean>({ value: checked, defaultValue, onValueChange });

        const onToggle = useCallback((event: ChangeEvent<HTMLInputElement>) => setChecked(event.target.checked), [setChecked]);

        const inputName = name ?? elementId;

        // A validation state colors the switch red or green instead of the `style` color
        const elClassName = getClassName([
            "switch",
            "bbr-switch",
            className,
            getSizeClassName(size, ElementSize.Normal),
            getStyleClassName(style, validationState),
            rounded ? "is-rounded" : "",
            outlined ? "is-outlined" : "",
            thin ? "is-thin" : "",
            rtl ? "is-rtl" : ""
        ]);

        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

        const hintElement = <InternalHint hint={hint} id={getFieldHintId(elementId)} validationState={validationState} />;

        if (isNotNullish(label) && isFormLabel) {
            return (
                <ComponentWithLabel
                    size={size}
                    id={elementId}
                    label={{
                        ...label,
                        horizontal: label.horizontal ?? false,
                        horizontalContainerClassName: getClassName([label.horizontalContainerClassName, "p-0"])
                    }}
                >
                    <input
                        {...dataAttributes}
                        {...fieldAriaAttributes}

                        ref={ref}
                        role="switch"
                        id={elementId}
                        type="checkbox"
                        name={inputName}
                        onFocus={onFocus}
                        required={required}
                        disabled={disabled}
                        onChange={onToggle}
                        autoFocus={autoFocus}
                        className={elClassName}
                        checked={shownChecked ?? false}
                        aria-checked={shownChecked ?? false}
                    />
                    <label title={title} htmlFor={elementId} className="is-empty" />
                    {hintElement}
                </ComponentWithLabel>
            );
        }

        const isEmptyLabel = isNullish(label);

        const labelClassName = isEmptyLabel ? "is-empty" : undefined;

        const labelDataAttributes = isNullish(label?.data) ? undefined : mapDataAttributes(label.data);

        return (
            <div className="bbr-field bbr-input field mr-2">
                <input
                    {...dataAttributes}
                    {...fieldAriaAttributes}

                    ref={ref}
                    role="switch"
                    id={elementId}
                    type="checkbox"
                    name={inputName}
                    onFocus={onFocus}
                    required={required}
                    disabled={disabled}
                    onChange={onToggle}
                    autoFocus={autoFocus}
                    className={elClassName}
                    checked={shownChecked ?? false}
                    aria-checked={shownChecked ?? false}
                    aria-label={isEmptyLabel ? title : undefined}
                />
                <label
                    {...labelDataAttributes}

                    htmlFor={elementId}
                    className={labelClassName}
                    title={isEmptyLabel ? title : label?.title}
                >
                    {label?.caption}
                </label>
                {hintElement}
            </div>
        );
    }
);

Switch.displayName = "Switch";

export default Switch;
