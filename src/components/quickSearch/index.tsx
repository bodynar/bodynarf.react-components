import {
    FC, KeyboardEvent as ReactKeyboardEvent, RefObject, useEffect, useMemo, useRef, useState,
} from "react";
import { Link } from "react-router";

import { flattenRoutes, FlatRoute } from "@app/pages/routing";

import { isMac } from "../../shared/utils";

import Dialog from "../dialog";

import styles from "./styles.module.scss";

const titleId = "quick-search-title";
const resultsId = "quick-search-results";
const maxResults = 8;

const nonTextInputs = [
    "checkbox", "radio", "range", "button", "submit", "reset", "file", "color", "image", "hidden",
];

/** Controls that take typing; a check box, a radio or a slider does not keep the shortcut away */
const textInputSelector = [
    `input${nonTextInputs.map(type => `:not([type="${type}"])`).join("")}`,
    "textarea",
    "select",
    '[contenteditable]:not([contenteditable="false"])',
    '[role="textbox"]',
    '[role="combobox"]',
].join(",");

type SearchResults = {
    /** Matches to show: never more than `maxResults` */
    pages: Array<FlatRoute>;

    /** Number of all matches */
    total: number;
};

/** Pages of the registry by their caption or by the caption of their group */
const searchPages = (query: string): SearchResults => {
    const needle = query.trim().toLowerCase();
    // Home and Changelog sit on top of the menu, the hints show what takes longer to find
    const pages = flattenRoutes().filter(({ caption, group }) =>
        needle === "" ? group != null
            : caption.toLowerCase().includes(needle) || (group?.caption.toLowerCase().includes(needle) ?? false));

    return { pages: pages.slice(0, maxResults), total: pages.length };
};

type QuickSearchProps = {
    open: boolean;

    onOpen: () => void;
    onClose: () => void;

    /** The button of the header that opens the same dialog */
    returnFocusRef: RefObject<HTMLElement | null>;

    /** The page of the app; it takes the focus after a result is chosen */
    pageRef: RefObject<HTMLElement | null>;
};

/** Search over the pages of the registry; opened by the header button or Ctrl+K */
const QuickSearch: FC<QuickSearchProps> = ({ open, onOpen, onClose, returnFocusRef, pageRef }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const [query, setQuery] = useState("");
    const { pages: results, total } = useMemo(() => searchPages(query), [query]);

    // The field is empty at every opening
    useEffect(() => {
        if (!open) {
            setQuery("");
        }
    }, [open]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            // ⌘K on Apple platforms and Ctrl+K everywhere else: Win+K opens the system panel on Windows
            const isShortcut = isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;

            if (!isShortcut || event.altKey || event.shiftKey || event.isComposing) {
                return;
            }

            // The physical key serves layouts that put another character on it; on Latin layouts the letter decides,
            // so that Ctrl+T of Dvorak stays with the browser
            const isByPosition = event.code === "KeyK" && !/^[a-z]$/i.test(event.key);

            if (!isByPosition && event.key.toLowerCase() !== "k") {
                return;
            }

            // The chord belongs to the site even when it stays unused:
            // otherwise the browser takes it for its address bar
            event.preventDefault();

            const isInTextInput = document.activeElement?.closest(textInputSelector) != null;
            const hasOpenDialog = document.querySelector("dialog[open]") != null;
            const isTouch = window.matchMedia("(pointer: coarse)").matches;

            if (open) {
                inputRef.current?.focus();
            } else if (!isInTextInput && !hasOpenDialog && !isTouch) {
                onOpen();
            }
        };

        // Capture phase: the open dialog keeps every keydown from reaching window, and still needs the chord here
        window.addEventListener("keydown", onKeyDown, true);

        return () => window.removeEventListener("keydown", onKeyDown, true);
    }, [open, onOpen]);

    // Esc is caught on the dialog, not on the page part: the close button is outside of it,
    // and a canceled keydown sends no close request
    const handleKeyDown = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
        // 229 is a key of a text composition: Safari sends the Enter that commits it with `isComposing` already false
        if (event.nativeEvent.isComposing || event.keyCode === 229) {
            return;
        }

        if (event.key === "Escape") {
            event.preventDefault();

            if (query.trim() === "") {
                onClose();
            } else {
                setQuery("");
                inputRef.current?.focus();
            }

            return;
        }

        const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []);
        const [first] = links;
        const last = links[links.length - 1];
        const isArrow = event.key === "ArrowDown" || event.key === "ArrowUp";

        if (document.activeElement === inputRef.current) {
            if (isArrow) {
                event.preventDefault();

                // From the field ↓ goes to the first result and ↑ to the last one
                (event.key === "ArrowDown" ? first : last)?.focus();
            } else if (event.key === "Enter" && !event.repeat && first != null) {
                event.preventDefault();
                first.click();
            }

            return;
        }

        const linkIndex = links.findIndex(link => link === document.activeElement);

        if (linkIndex !== -1 && isArrow) {
            event.preventDefault();

            // ↓ on the last result and ↑ on the first one return to the field
            const isEdge = event.key === "ArrowDown" ? linkIndex === links.length - 1 : linkIndex === 0;

            (isEdge ? inputRef.current : links[linkIndex + (event.key === "ArrowDown" ? 1 : -1)])?.focus();

            return;
        }

        // Letters typed anywhere else in the dialog go to the field; Enter and Space keep pressing their control
        if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
            inputRef.current?.focus();
        }
    };

    // The count is read out on every change, so it names all matches and not only the ones on screen
    const count = total === 1 ? "1 result" : `${total} results`;
    const shown = total > maxResults ? `${count}, first ${maxResults} shown` : count;
    const announcement = query.trim() === "" ? "Suggestions" : `“${query.trim()}”: ${shown}`;

    return (
        <Dialog
            open={open}
            variant="modal"
            title="Quick search"
            titleId={titleId}
            closeLabel="Close search"
            initialFocusRef={inputRef}
            returnFocusRef={returnFocusRef}
            navigateFocusRef={pageRef}
            onClose={onClose}
            onKeyDown={handleKeyDown}
        >
            <div className={styles.body}>
                <div className={styles.field}>
                    <i className={`bi bi-search ${styles["field__icon"]}`} aria-hidden="true" />
                    <input
                        ref={inputRef}
                        type="search"
                        className={styles["field__input"]}
                        aria-label="Search pages"
                        aria-controls={resultsId}
                        placeholder="Page name"
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                    />
                </div>
                <ul id={resultsId} ref={listRef} className={styles.results} role="list">
                    {results.map(({ path, caption, group }) =>
                        <li key={path}>
                            <Link to={path} className={styles.result}>
                                <span className={styles["result__name"]}>{caption}</span>
                                <span className={styles["result__meta"]}>
                                    {group != null ? (
                                        <span className={styles["result__group"]}>{group.caption}</span>
                                    ) : null}
                                    <i className={`bi bi-arrow-up-right ${styles["result__arrow"]}`} aria-hidden="true" />
                                </span>
                            </Link>
                        </li>
                    )}
                </ul>
                {query.trim() !== "" && total === 0 ? (
                    <p className={styles.empty}>
                        No matches for “{query.trim()}”
                    </p>
                ) : null}
                <p className={styles.hidden} role="status">
                    {announcement}
                </p>
            </div>
        </Dialog>
    );
};

export default QuickSearch;
