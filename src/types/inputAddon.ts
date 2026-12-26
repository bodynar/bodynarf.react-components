import type { BaseElementProps } from "./base/baseElementProps";
import type { ClickableElement } from "./base/clickableElement";
import type { DisableableElement } from "./base/disableableElement";
import type { ElementIcon } from "./elementIcon";
import type { ElementWithIcon } from "./base/elementWithIcon";
import type { StylableElement } from "./base/stylableElement";

/** Static, non-interactive text addon attached to an input. */
export type InputTextAddon = StylableElement & {
    /** Discriminator for a text addon. */
    type: "text";

    /** Text shown inside the addon. */
    content: string;

    /** Additional class names of the addon element */
    className?: string;

    /** Title (tooltip) of the addon element */
    title?: string;
};

/** Static, non-interactive icon addon attached to an input. */
export type InputIconAddon = Required<ElementWithIcon> &
    StylableElement & {
        /** Discriminator for an icon addon. */
        type: "icon";

        /** Additional class names of the addon element */
        className?: string;

        /** Title (tooltip) of the addon element */
        title?: string;
    };

/**
 * Interactive button addon attached to an input.
 * `onClick` comes from {@link ClickableElement} and stays required — a button addon must do something,
 * as well as have content: `caption` or `icon` must be set
 */
export type InputButtonAddon = DisableableElement &
    Required<ClickableElement> &
    StylableElement &
    Pick<BaseElementProps, "className" | "title"> &
    (
        | {
              /** Discriminator for a button addon. */
              type: "button";

              /** Button caption. */
              caption: string;

              /** Icon configuration. */
              icon?: ElementIcon;
          }
        | {
              /** Discriminator for a button addon. */
              type: "button";

              /** Icon configuration. */
              icon: ElementIcon;

              /** Button caption. */
              caption?: string;
          }
    );

/**
 * Addon that can be attached to the left or right of an input primitive.
 * @see InputTextAddon, InputIconAddon, InputButtonAddon
 */
export type InputAddon = InputTextAddon | InputIconAddon | InputButtonAddon;
