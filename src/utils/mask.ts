import { isNullish, isNotNullish } from "@bodynarf/utils";

import type { MaskPattern, MaskTokens, MaskTransform } from "@bbr/types";

type MaskElement = { kind: "literal"; optional: boolean; value: string } | { kind: "slot"; optional: boolean; pattern: RegExp };

/** Result of applying a mask to a text */
export type MaskResult = {
    /** Formatted text: the accepted characters with the literals of the mask */
    value: string;

    /** The accepted characters only, without the literals */
    rawValue: string;

    /** Index of each `rawValue` character in `value` */
    charIndexes: ReadonlyArray<number>;

    /** Index of each `rawValue` character in the source text */
    sourceIndexes: ReadonlyArray<number>;
};

const BUILT_IN_TOKENS: MaskTokens = {
    "9": /[0-9]/,
    a: /[A-Za-z]/,
    A: /[A-Z]/,
    "*": /[0-9A-Za-z]/
};

// The `g` and `y` flags make `RegExp.test` alternate between matches
const createSlot = (pattern: RegExp, optional: boolean): MaskElement => ({
    kind: "slot",
    optional,
    pattern: new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ""))
});

const createLiteral = (value: string, optional: boolean): MaskElement => ({ kind: "literal", optional, value });

const parseMask = (mask: MaskPattern, tokens?: MaskTokens): Array<MaskElement> => {
    if (typeof mask !== "string") {
        return mask.map((item) => (typeof item === "string" ? createLiteral(item, false) : createSlot(item, false)));
    }

    const elements: Array<MaskElement> = [];
    let optional = false;

    for (let index = 0; index < mask.length; index++) {
        const char = mask.charAt(index);

        if (char === "\\") {
            elements.push(createLiteral(mask[++index] ?? "\\", optional));
        } else if (!optional && char === "?") {
            optional = true;
        } else {
            const pattern = tokens?.[char] ?? BUILT_IN_TOKENS[char];

            elements.push(isNotNullish(pattern) ? createSlot(pattern, optional) : createLiteral(char, optional));
        }
    }

    return elements;
};

/**
 * Filters the characters of `input` through the slots of the mask and adds the literals.
 * Characters that fit no slot are dropped, so an already formatted text can be passed again.
 */
export const applyMask = (mask: MaskPattern, input: string, tokens?: MaskTokens, transform?: MaskTransform): MaskResult => {
    const elements = parseMask(mask, tokens);
    const chars: Array<string> = [];
    const sourceIndexes: Array<number> = [];
    let inputIndex = 0;

    for (const element of elements) {
        if (inputIndex >= input.length) {
            break;
        }

        if (element.kind === "literal") {
            // A literal is taken from the input when the user typed it, otherwise it is added below
            if (input.startsWith(element.value, inputIndex)) {
                inputIndex += element.value.length;
            }

            continue;
        }

        while (inputIndex < input.length) {
            const char = input.charAt(inputIndex);

            inputIndex++;

            const candidate = isNullish(transform) ? char : transform(char);

            if (candidate.length === 1 && element.pattern.test(candidate)) {
                chars.push(candidate);
                sourceIndexes.push(inputIndex - 1);
                break;
            }
        }
    }

    let value = "";
    const charIndexes: Array<number> = [];
    let count = 0;

    for (const element of elements) {
        if (count === chars.length) {
            // Nothing else is entered: only the literals that close a complete group are still added
            if (count === 0 || element.optional || element.kind === "slot") {
                break;
            }

            value += element.value;
        } else if (element.kind === "literal") {
            value += element.value;
        } else {
            charIndexes.push(value.length);
            value += chars[count];
            count++;
        }
    }

    return { charIndexes, sourceIndexes, value, rawValue: chars.join("") };
};

/**
 * Caret position in `result.value` after an edit of the text the result was built from.
 *
 * The caret is placed after the characters that came before `caret` in that text.
 * A forward deletion keeps it in front of the character that follows instead.
 */
export const getMaskCaret = (
    { charIndexes, sourceIndexes, value }: MaskResult,
    /** Caret position in the source text of the result */
    caret: number,
    /** Direction of a deletion; omitted for any other edit */
    deletion?: "backward" | "forward"
): number => {
    let kept = 0;

    for (const sourceIndex of sourceIndexes) {
        if (sourceIndex >= caret) {
            break;
        }

        kept++;
    }

    const next = charIndexes[kept];

    // The caret stands after every accepted character
    if (isNullish(next)) {
        return value.length;
    }

    if (deletion === "forward" || kept === 0) {
        return next;
    }

    const previous = charIndexes[kept - 1];

    // The character before the caret was not taken (a literal or a rejected one): the caret stays in front of the next
    return sourceIndexes[kept - 1] === caret - 1 && isNotNullish(previous) ? previous + 1 : next;
};
