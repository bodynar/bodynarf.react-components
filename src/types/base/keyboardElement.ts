import type { KeyboardEventHandler } from "react";

/** Element with keyboard events */
export type KeyboardElement = {
    /** Key down handler */
    onKeyDown?: KeyboardEventHandler<HTMLElement>;

    /** Key up handler */
    onKeyUp?: KeyboardEventHandler<HTMLElement>;
};
