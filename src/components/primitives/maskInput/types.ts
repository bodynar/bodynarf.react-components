import {
    BaseNotNullableInputElementProps,
    BlurableElement,
    ElementWithAddons,
    KeyboardElement,
    MaskPattern,
    MaskTokens,
    MaskTransform,
    TextFieldElement,
} from "@bbr/types";

/** MaskInput component props type */
export type MaskInputProps =
    & BaseNotNullableInputElementProps<string>
    & BlurableElement
    & KeyboardElement
    & ElementWithAddons
    & TextFieldElement
    & {
        /** Mask of the field: tokens (`9`, `a`, `A`, `*`), literals, `\` and `?`, or an array of literals and RegExp tokens */
        mask: MaskPattern;

        /**
         * Current value of the field: the entered characters with the literals of the mask, as it is displayed.
         * Makes the component controlled: without it the field keeps its own value (`defaultValue`).
         */
        value?: string;

        /** Custom mask tokens. They extend the built-in ones and override those with the same key */
        tokens?: MaskTokens;

        /** Show a clear (×) button that empties the field */
        clearable?: boolean;

        /** Title of the clear button; also its accessible name. @default "Clear" */
        clearTitle?: string;

        /** Converts each entered character before it is checked against the mask */
        transform?: MaskTransform;

        /** Called with the entered characters only, without the literals of the mask */
        onRawValueChange?: (rawValue: string) => void;

        /**
         * Lets the mask depend on the entered characters: return another `mask` to switch to it.
         * Receives the value without the literals.
         */
        modify?: (rawValue: string) => { mask?: MaskPattern } | undefined;
    };
