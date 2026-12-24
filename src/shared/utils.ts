import { KeyboardEvent, MouseEvent } from "react";

/** Apple platform: ⌘K opens the search instead of Ctrl+K, and Ctrl+click is the context menu */
export const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform);

/** The first click of a series. A click made from the keyboard has no number and counts as the first */
export const isFirstClick = (event: MouseEvent<HTMLElement>): boolean => event.detail < 2;

/**
 * Keeps a link from following the second and the later clicks of a series.
 * React Router skips navigation when the click is canceled.
 */
export const ignoreRepeatClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (!isFirstClick(event)) {
        event.preventDefault();
    }
};

/**
 * Keeps a held Enter to one press on a button that toggles something (a fold of the menu, the thin mode of the
 * sidebar, a version of the changelog) or opens or closes a dialog: every repeat of the key would otherwise
 * act as one more press. A canceled keydown sends no keypress, and a button activates on keypress.
 */
export const ignoreHeldEnter = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === "Enter" && event.repeat) {
        event.preventDefault();
    }
};
