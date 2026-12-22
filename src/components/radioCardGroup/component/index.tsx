import {
    type ChangeEvent,
    type FocusEvent,
    forwardRef,
    type ForwardRefExoticComponent,
    type RefAttributes,
    useCallback,
    useMemo
} from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import {
    getFieldAriaAttributes,
    getFieldColor,
    getFieldHintId,
    getSizeClassName,
    hasValidationMessages,
    mapDataAttributes
} from "@bbr/utils";
import Icon from "@bbr/components/icon";
import InternalHint from "@bbr/internalComponent/hint";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { RadioCardGroupProps } from "../types";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/**
 * RadioCardGroup — single selection from a set of card-like options.
 * `ref` points at the `<input>` of the selected card, or at the first enabled one when nothing is selected
 */
const RadioCardGroup: ForwardRefExoticComponent<RadioCardGroupProps & RefAttributes<HTMLInputElement>> = forwardRef<
    HTMLInputElement,
    RadioCardGroupProps
>(
    (
        {
            items,
            value,
            defaultValue,
            onChange,
            name,
            id,
            label,
            ariaLabel,
            required,
            columns = 1,
            size = ElementSize.Normal,
            style = ElementColor.Primary,
            hint,
            validationState,
            onFocus,
            onBlur,

            className,
            title,
            data
        },
        ref
    ) => {
        const elementId = useStableId(id);
        const [currentValue, setValue] = useControllableState<string>({ value, defaultValue, onValueChange: onChange });

        // An omitted item value falls back to its label
        const normalizedItems = useMemo(() => items.map((item) => ({ ...item, value: item.value ?? item.label })), [items]);

        const onValueChange = useCallback(
            (event: ChangeEvent<HTMLInputElement>) => {
                setValue(event.target.value);
            },
            [setValue]
        );

        // The focus moving between the cards stays inside the group, so it is not a blur of the field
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

        const refItemValue =
            normalizedItems.find((item) => item.value === currentValue)?.value ?? normalizedItems.find((item) => !item.disabled)?.value;

        const hasMessages = !isNullish(hint) || hasValidationMessages(validationState);

        // A validation state colors the accent red or green, like the border of a text field
        const accent = getFieldColor(style, validationState) ?? ElementColor.Primary;

        const containerClassName = getClassName([
            "bbr-radio-card-group",
            `bbr-radio-card-group--${accent}`,
            getSizeClassName(size, ElementSize.Normal),
            className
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
                style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}

                aria-label={ariaLabel}
                aria-required={required || undefined}
                aria-labelledby={label ? labelId : undefined}

                onFocus={onFocus}
                onBlur={onGroupBlur}
            >
                {normalizedItems.map((item, index) => {
                    const isSelected = item.value === currentValue;

                    const cardClassName = getClassName([
                        "bbr-radio-card",
                        isSelected ? "is-selected" : "",
                        item.disabled ? "is-disabled" : ""
                    ]);

                    return (
                        <label
                            key={item.value}

                            className={cardClassName}
                        >
                            <input
                                type="radio"

                                name={groupName}
                                value={item.value}
                                required={required}
                                checked={isSelected}
                                onChange={onValueChange}
                                disabled={item.disabled}
                                id={`${elementId}-${index}`}
                                ref={item.value === refItemValue ? ref : undefined}

                                className="bbr-radio-card__input"
                            />
                            {item.icon ? (
                                <span className="bbr-radio-card__icon">
                                    <Icon {...item.icon} />
                                </span>
                            ) : null}
                            <span className="bbr-radio-card__label">{item.label}</span>
                            {item.description ? <span className="bbr-radio-card__description">{item.description}</span> : null}
                        </label>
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

RadioCardGroup.displayName = "RadioCardGroup";

export default RadioCardGroup;
