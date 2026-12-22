import { type ChangeEvent, type CompositionEvent, useCallback, useMemo, useRef, useState } from "react";

import { emptyFn, isNotNullish, isNullish } from "@bodynarf/utils";

import { useElementRef, useIsomorphicLayoutEffect } from "@bbr/hooks";
import { applyMask, getMaskCaret, type MaskResult } from "@bbr/utils";

import type { MaskInputProps } from "../types";

type MaskInputStateProps = Pick<
    MaskInputProps,
    "defaultValue" | "mask" | "modify" | "onRawValueChange" | "onValueChange" | "tokens" | "transform" | "value"
>;

type Deletion = "backward" | "forward";

/** Direction of the deleted fragment; `undefined` for any other edit */
const getDeletion = (inputType: string | undefined): Deletion | undefined => {
    if (inputType?.startsWith("delete") !== true) {
        return undefined;
    }

    if (inputType.endsWith("Backward")) {
        return "backward";
    }

    return inputType.endsWith("Forward") ? "forward" : undefined;
};

export const useMaskInput = ({
    defaultValue,
    value,
    mask,
    tokens,
    transform,
    modify,
    onValueChange = emptyFn,
    onRawValueChange
}: MaskInputStateProps) => {
    const inputRef = useElementRef<HTMLInputElement>();
    const composingRef = useRef(false);
    /** Text of the last finished composition: the `input` event that follows `compositionend` in some browsers repeats it */
    const composedValueRef = useRef<string | undefined>(undefined);
    const pendingCaretRef = useRef<number | undefined>(undefined);
    const [internalValue, setInternalValue] = useState<string>(defaultValue ?? "");
    const [everControlled] = useState(() => isNotNullish(value));
    const [composingValue, setComposingValue] = useState<string | undefined>(undefined);
    const [editId, setEditId] = useState(0);

    /** Sticky flag: the component stays controlled once a value has been provided. */
    const isControlled = useMemo(() => everControlled || isNotNullish(value), [everControlled, value]);
    const committed = useMemo(() => (isControlled ? (value ?? "") : internalValue), [isControlled, value, internalValue]);

    /** Formats a text with the mask, or with the one `modify` returns for it */
    const maskValue = useCallback(
        (source: string): MaskResult => {
            const base = applyMask(mask, source, tokens, transform);
            const dynamicMask = modify?.(base.rawValue)?.mask;

            return isNullish(dynamicMask) ? base : applyMask(dynamicMask, source, tokens, transform);
        },
        [mask, modify, tokens, transform]
    );

    const current = useMemo(() => maskValue(committed), [committed, maskValue]);

    /** While a composition is in progress the field shows the text being composed */
    const text = useMemo(() => composingValue ?? current.value, [composingValue, current]);

    const commit = useCallback(
        (next: string, rawValue: string) => {
            if (!isControlled) {
                setInternalValue(next);
            }

            onValueChange(next);
            onRawValueChange?.(rawValue);
        },
        [isControlled, onRawValueChange, onValueChange]
    );

    const applyEdit = useCallback(
        (input: HTMLInputElement, inputType: string | undefined) => {
            const source = input.value;
            const caret = input.selectionStart ?? source.length;
            const deletion = getDeletion(inputType);
            let result = maskValue(source);
            let caretAfter: number | undefined;

            // Backspace on a literal would only move the caret: the entered character before it is removed instead.
            // The characters before the caret are the same in both texts, the caret is where the deletion happened
            if (deletion === "backward" && result.rawValue === current.rawValue && result.rawValue !== "") {
                const deletedLength = current.value.length - source.length;
                const keptBefore = current.sourceIndexes.filter((index) => index < caret).length;
                const keptDeleted = current.sourceIndexes.filter((index) => index >= caret && index < caret + deletedLength).length;

                if (keptDeleted === 0 && keptBefore > 0) {
                    const rawValue = result.rawValue;

                    result = maskValue(`${rawValue.slice(0, keptBefore - 1)}${rawValue.slice(keptBefore)}`);

                    // The result is built from another text: the caret goes after the character that precedes the removed one
                    const anchor = result.charIndexes[keptBefore - 1];

                    caretAfter = isNullish(anchor) ? result.value.length : anchor + 1;
                }
            }

            // The browser places its own selection after an undo
            if (inputType?.startsWith("history") !== true) {
                pendingCaretRef.current = caretAfter ?? getMaskCaret(result, caret, deletion);
            }

            setEditId((id) => id + 1);
            commit(result.value, result.rawValue);
        },
        [commit, current, maskValue]
    );

    // `editId` makes the effect run for a rejected edit too, when the value stays the same
    useIsomorphicLayoutEffect(() => {
        const input = inputRef.current;

        if (isNullish(input)) {
            return;
        }

        const caret = pendingCaretRef.current;

        pendingCaretRef.current = undefined;

        // A rejected edit is still in the field, as the value has not changed
        if (input.value !== text) {
            input.value = text;
        }

        if (isNotNullish(caret) && document.activeElement === input) {
            input.setSelectionRange(caret, caret);
        }
    }, [inputRef, text, editId]);

    const onClear = useCallback(() => commit("", ""), [commit]);

    const onChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const native = event.nativeEvent as InputEvent;

            // The text is masked once the composition is over
            if (composingRef.current || native.isComposing === true) {
                composingRef.current = true;
                setComposingValue(event.target.value);

                return;
            }

            if (event.target.value === composedValueRef.current) {
                composedValueRef.current = undefined;

                return;
            }

            applyEdit(event.target, native.inputType);
        },
        [applyEdit]
    );

    const onCompositionStart = useCallback(() => {
        composingRef.current = true;
    }, []);

    const onCompositionEnd = useCallback(
        (event: CompositionEvent<HTMLInputElement>) => {
            composingRef.current = false;
            setComposingValue(undefined);

            composedValueRef.current = event.currentTarget.value;

            applyEdit(event.currentTarget, undefined);
        },
        [applyEdit]
    );

    return {
        inputRef,
        text,
        onChange,
        onClear,
        onCompositionStart,
        onCompositionEnd
    };
};
