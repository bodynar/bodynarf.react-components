import { type ChangeEvent, forwardRef, type ForwardRefExoticComponent, type RefAttributes, useCallback, useEffect } from "react";

import { emptyFn, getClassName, isNotNullish, isNullish, isNullOrEmpty } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { useElementRef, useMergeRefs, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";
import InternalHint from "@bbr/internalComponent/hint";

import "../../../../styles/tokens.scss";
import "./style.scss";

import type { CheckBoxProps } from "../types";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Boolean input component. `ref` points at the `<input>` element */
const CheckBox: ForwardRefExoticComponent<CheckBoxProps & RefAttributes<HTMLInputElement>> = forwardRef<HTMLInputElement, CheckBoxProps>(
    (
        {
            onValueChange = emptyFn,
            defaultValue,
            label,
            name,
            id,
            required,
            size = ElementSize.Normal,
            style = ElementColor.Default,
            disabled = false,
            rounded = false,
            block = false,
            withoutBorder = false,
            hasBackgroundColor = false,
            fixBackgroundColor = false,
            isFormLabel = false,
            checked,
            indeterminate = false,
            autoFocus,
            onFocus,
            hint,
            validationState,
            ariaLabel,

            className,
            data,
            title
        },
        ref
    ) => {
        const elementId = useStableId(id);

        const inputRef = useElementRef<HTMLInputElement>();
        const mergedRef = useMergeRefs([ref, inputRef]);

        const onChecked = useCallback(
            (event: ChangeEvent<HTMLInputElement>) => {
                // Native activation clears the mixed state even if the parent keeps it.
                event.currentTarget.indeterminate = indeterminate;
                onValueChange(event.target.checked);
            },
            [indeterminate, onValueChange]
        );

        useEffect(() => {
            if (inputRef.current) {
                inputRef.current.indeterminate = indeterminate;
            }
        }, [indeterminate, inputRef]);

        const inputName = name ?? elementId;

        const isControlled = checked !== undefined;

        // The default color adds no class; a validation state colors the checkmark red or green
        const colorClassName = getStyleClassName(style, validationState);

        const elClassName = getClassName([
            "m-check-radio",
            className,
            hasBackgroundColor ? "has-background-color" : "",
            fixBackgroundColor && hasBackgroundColor ? "m-has-background-color" : "",
            getSizeClassName(size, ElementSize.Normal),
            rounded ? "is-circle" : "",
            colorClassName,
            block ? "is-block" : "",
            withoutBorder ? "has-no-border" : ""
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
                        {...(isControlled ? { checked } : { defaultChecked: defaultValue })}

                        id={elementId}
                        ref={mergedRef}
                        type="checkbox"
                        name={inputName}
                        onFocus={onFocus}
                        required={required}
                        disabled={disabled}
                        onChange={onChecked}
                        autoFocus={autoFocus}
                        className={elClassName}
                    />
                    <label title={title} htmlFor={elementId} className="is-empty" />
                    {hintElement}
                </ComponentWithLabel>
            );
        }

        const isEmptyLabel = isNullish(label);

        const labelClassName = isEmptyLabel ? "is-empty" : undefined;

        const labelDataAttributes = isNullish(label?.data) ? undefined : mapDataAttributes(label.data);

        const wrapperClassName = getClassName([
            "bbr-field",
            "bbr-input",
            "field",
            isNullish(label) || isNullOrEmpty(label.caption) ? undefined : "mr-2"
        ]);

        return (
            <div className={wrapperClassName}>
                <input
                    {...(isControlled ? { checked } : { defaultChecked: defaultValue })}
                    {...dataAttributes}
                    {...fieldAriaAttributes}

                    id={elementId}
                    ref={mergedRef}
                    type="checkbox"
                    name={inputName}
                    onFocus={onFocus}
                    required={required}
                    disabled={disabled}
                    onChange={onChecked}
                    autoFocus={autoFocus}
                    className={elClassName}
                    aria-label={ariaLabel ?? (isEmptyLabel ? title : undefined)}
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

CheckBox.displayName = "CheckBox";

export default CheckBox;
