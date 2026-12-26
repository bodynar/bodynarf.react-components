import { type ChangeEvent, type FocusEvent, forwardRef, type ForwardRefExoticComponent, type RefAttributes, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import {
    getFieldAriaAttributes,
    getFieldHintId,
    getSizeClassName,
    getStyleClassName,
    hasValidationMessages,
    mapDataAttributes
} from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";

import "../../../../styles/tokens.scss";
import "./style.scss";

import type { RadioGroupProps } from "../types";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/**
 * RadioGroup component for selecting one option from multiple.
 * `ref` points at the `<input>` of the selected option, or at the first enabled one when nothing is selected
 */
const RadioGroup: ForwardRefExoticComponent<RadioGroupProps & RefAttributes<HTMLInputElement>> = forwardRef<
    HTMLInputElement,
    RadioGroupProps
>(
    (
        {
            items,
            value,
            defaultValue,
            onValueChange = emptyFn,
            name,
            id,
            label,
            ariaLabel,
            required,
            size = ElementSize.Normal,
            style,
            disabled = false,
            horizontal = false,
            block = false,
            circle = true,
            withoutBorder = false,
            hasBackgroundColor = false,
            hint,
            validationState,
            onFocus,
            onBlur,

            className,
            data,
            title
        },
        ref
    ) => {
        const elementId = useStableId(id);

        const onSelectedIdChange = useCallback(
            (nextId: string) => {
                const selectedItem = items.find((item) => item.id === nextId);

                if (isNotNullish(selectedItem)) {
                    onValueChange(selectedItem);
                }
            },
            [items, onValueChange]
        );

        const [selectedId, setSelectedId] = useControllableState<string>({ value, defaultValue, onValueChange: onSelectedIdChange });

        const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setSelectedId(event.target.value), [setSelectedId]);

        // The focus moving between the options stays inside the group, so it is not a blur of the field
        const onGroupBlur = useCallback(
            (event: FocusEvent<HTMLDivElement>) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    onBlur?.(event);
                }
            },
            [onBlur]
        );

        const groupName = name ?? elementId;
        const labelId = `${elementId}-label`;

        const refItemId = items.find((item) => item.id === selectedId)?.id ?? items.find((item) => !item.disabled)?.id;

        const hasMessages = !isNullish(hint) || hasValidationMessages(validationState);

        const containerClassName = getClassName(["bbr-radio-group", className, horizontal ? "is-horizontal" : ""]);

        const radioClassName = getClassName([
            "bbr-radio",
            getSizeClassName(size, ElementSize.Normal),
            getStyleClassName(style, validationState),
            circle ? "is-circle" : "",
            block ? "is-block" : "",
            withoutBorder ? "has-no-border" : "",
            hasBackgroundColor ? "has-background-color" : ""
        ]);

        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

        const group = (
            <div
                {...dataAttributes}
                {...fieldAriaAttributes}

                title={title}
                id={elementId}
                role="radiogroup"
                className={containerClassName}

                aria-label={ariaLabel}
                aria-required={required || undefined}
                aria-labelledby={label ? labelId : undefined}

                onFocus={onFocus}
                onBlur={onGroupBlur}
            >
                {items.map((item) => {
                    const itemId = `${elementId}-${item.id}`;
                    const isDisabled = disabled || item.disabled;
                    const isChecked = selectedId === item.id;

                    const itemDataAttributes = isNullish(item.title) ? undefined : { title: item.title };

                    return (
                        <div
                            key={item.id}

                            className="bbr-radio-item"
                        >
                            <input
                                id={itemId}
                                type="radio"
                                value={item.id}
                                name={groupName}
                                checked={isChecked}
                                onChange={onChange}
                                required={required}
                                disabled={isDisabled}

                                className={radioClassName}
                                ref={item.id === refItemId ? ref : undefined}
                            />
                            <label
                                {...itemDataAttributes}

                                htmlFor={itemId}
                            >
                                {item.displayValue}
                            </label>
                        </div>
                    );
                })}
            </div>
        );

        const content = (
            <>
                {group}
                <InternalHint hint={hint} id={getFieldHintId(elementId)} validationState={validationState} />
            </>
        );

        // Without a label and without messages the group is the root, as it is in the simplest usage
        if (isNullish(label) && !hasMessages) {
            return content;
        }

        // The label names a group of inputs, so it is not bound to any of them with `htmlFor`
        return (
            <div className="bbr-field bbr-input field">
                {isNullish(label) ? null : (
                    <div id={labelId} className="label">
                        {label}
                    </div>
                )}
                {content}
            </div>
        );
    }
);

RadioGroup.displayName = "RadioGroup";

export default RadioGroup;
