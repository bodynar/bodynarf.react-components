import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { isNullish } from "@bodynarf/utils";

/** Params of {@link useControllableState} */
export type UseControllableStateParams<TValue> = {
    /**
     * Value kept by the parent. When it is set, the component is controlled: the shown value
     * follows it and changes only when it changes. Edits are reported through `onValueChange`.
     *
     * The mode does not change back: a component that has been controlled with this prop
     * stays controlled when the prop becomes `undefined`, and shows an empty value then
     */
    value?: TValue;

    /**
     * Initial value when the component keeps the value itself (`value` is not set).
     * It is read once, on mount
     */
    defaultValue?: TValue;

    /** Handler of every change of the value, in both modes */
    onValueChange?: (value: TValue) => void;
};

/** Value of the field and the setter that reports the change */
export type ControllableState<TValue> = [
    /** Value to show: the controlled one when it is set, the kept one otherwise */
    shownValue: TValue | undefined,

    /** Setter to call on a user edit: reports the change and keeps it in the uncontrolled mode */
    setter: (nextValue: TValue) => void
];

/**
 * Value of a field that works in two modes, the same way in every field.
 * Controlled when `value` is set: the parent updates it in `onValueChange`.
 * Otherwise the value is kept inside the component from `defaultValue`.
 * The same mode logic is used by the fields that keep their value themselves (MaskInput, TimePicker)
 *
 * @param params - Value, default value and change handler
 * @returns Value to show and the setter to call on a user edit
 */
export const useControllableState = <TValue>({
    value,
    defaultValue,
    onValueChange
}: UseControllableStateParams<TValue>): ControllableState<TValue> => {
    const [innerValue, setInnerValue] = useState<TValue | undefined>(defaultValue);
    const onValueChangeRef = useRef(onValueChange);

    /** Sticky flag: the component does not go back to the uncontrolled mode once it has been controlled. */
    const [everControlled] = useState(() => !isNullish(value));
    const isControlled = useMemo(() => everControlled || !isNullish(value), [everControlled, value]);

    useEffect(() => {
        onValueChangeRef.current = onValueChange;
    }, [onValueChange]);

    const setValue = useCallback(
        (nextValue: TValue) => {
            onValueChangeRef.current?.(nextValue);

            if (!isControlled) {
                setInnerValue(nextValue);
            }
        },
        [isControlled]
    );

    return [isControlled ? value : innerValue, setValue];
};
