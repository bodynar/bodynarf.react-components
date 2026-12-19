import type {
    BaseElementProps,
    ClickableElement,
    DisableableElement,
    ElementWithIcon,
    OutlinedElement,
    RoundedElement,
    SizableElement
} from "@bbr/types";
import type { ButtonStyle } from "@bbr/components/button";

/** A single button in a {@link ButtonGroupProps}. */
export type ButtonGroupItem = ElementWithIcon &
    DisableableElement &
    ClickableElement &
    Pick<BaseElementProps, "title"> & {
        /**
         * Unique identifier of the button across the group. It is the key of the button:
         * set it when the buttons change and a button must keep its state through the re-renders
         */
        id?: string;

        /** Button caption. */
        caption?: string;
    };

/** Props for a group of attached buttons sharing a single style. */
export type ButtonGroupProps = BaseElementProps &
    SizableElement &
    OutlinedElement &
    RoundedElement & {
        /** Buttons to render. */
        items: ButtonGroupItem[];

        /**
         * Shared button style applied to every button.
         * @default ButtonStyle.Primary
         */
        style?: ButtonStyle;

        /** Whether buttons use the light color variant. */
        light?: boolean;

        /** Whether the group is laid out vertically (default `false`). */
        vertical?: boolean;

        /**
         * Accessible name of the group: what its buttons do together, e.g. `Text alignment`.
         * Without it the group is unnamed and every button is announced on its own
         */
        ariaLabel?: string;
    };
