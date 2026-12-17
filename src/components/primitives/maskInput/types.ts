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
         * Makes the component controlled, and it stays controlled when the prop becomes `undefined` afterwards:
         * the field shows an empty value then. Without it the field keeps its own value (`defaultValue`).
         *
         * A value that does not fit the mask is shown as the mask formats it (`5551234567890` in
         * `(999) 999-9999` becomes `(555) 123-4567`) and nothing is reported. Pass what `onValueChange` gave
         */
        value?: string;

        /** Custom mask tokens. They extend the built-in ones and override those with the same key */
        tokens?: MaskTokens;

        /** Show a clear (×) button that empties the field. Hidden when the field is readonly, disabled or empty */
        clearable?: boolean;

        /** Title of the clear button; also its accessible name. @default "Clear" */
        clearTitle?: string;

        /** Converts each entered character before it is checked against the mask */
        transform?: MaskTransform;

        /** Called with the entered characters only, without the literals of the mask */
        onRawValueChange?: (rawValue: string) => void;

        /**
         * Lets the mask depend on the entered characters: return another `mask` to switch to it.
         * Receives the value without the literals, already filtered by the current mask: a character
         * the current mask drops never reaches it, so the next mask cannot allow what the current one rejects
         */
        modify?: (rawValue: string) => { mask?: MaskPattern } | undefined;
    };
