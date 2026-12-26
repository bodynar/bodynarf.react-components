import { FC, Ref, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigationType } from "react-router";

import { MenuItem, RouteMenuItem, searchRoutes, wordsOf } from "@app/pages/routing";
import componentPreviews from "@app/pages/components/previews";
import controlPreviews from "@app/pages/controls/previews";

import { useStoredState } from "../../shared/hooks";
import { ignoreRepeatClick } from "../../shared/utils";

import styles from "./styles.module.scss";

/** Preview of the tile of a page */
type Preview = FC;

const previews: Readonly<Record<string, Readonly<Record<string, Preview>>>> = {
    "component-group": componentPreviews,
    "control-group": controlPreviews,
};

const viewStorageKey = "bbr-section-view";

type View = "grid" | "list";

const views: ReadonlyArray<View> = ["grid", "list"];

const queryStorageKey = (group: string): string => `bbr-section-query-${group}`;

const readQuery = (key: string): string => {
    try {
        return sessionStorage.getItem(key) ?? "";
    } catch {
        return "";
    }
};

// The record exists only while the filter is not empty: Back to a page which was left without one shows the whole group
const storeQuery = (key: string, query: string): void => {
    try {
        if (query === "") {
            sessionStorage.removeItem(key);
        } else {
            sessionStorage.setItem(key, query);
        }
    } catch {
        // Storage is blocked: the filter lives in this page alone
    }
};

/** The filter kept in the history entry of the page, when the entry carries one */
const entryQuery = (state: unknown): string | undefined => {
    const query = (state as { query?: unknown } | null | undefined)?.query;

    return typeof query === "string" ? query : undefined;
};

// The filter is written into the history entry of the page itself (decision 20): Back to an earlier visit of the group
// returns the filter of that visit even when the group was opened anew in between and its record was gone
const storeEntryQuery = (query: string): void => {
    const entry = (window.history.state ?? {}) as Record<string, unknown>;
    const usr = typeof entry.usr === "object" && entry.usr !== null ? entry.usr : {};

    window.history.replaceState({ ...entry, usr: { ...usr, query } }, "", window.location.href);
};

const noCuts: ReadonlyMap<string, string> = new Map();

/** Sign of the group with the name of the page: the tile of a page which has no preview */
const Sign: FC<{ group: MenuItem; name: string }> = ({ group, name }) => (
    <div className={styles.sign}>
        <span className={styles["sign__badge"]}>
            <i className={`bi ${group.icon}`} aria-hidden="true" />
        </span>
        <span className={styles["sign__name"]}>{name}</span>
    </div>
);

/** Offsets right after every word of the text */
const wordEnds = (text: string): number[] => {
    const ends: number[] = [];

    for (let at = 0; at < text.length; at++) {
        if (text[at] !== " " && text[at + 1] === " ") {
            ends.push(at + 1);
        }
    }

    ends.push(text.length);

    return ends;
};

/** Whether the text takes at most two lines in the measuring element */
const fitsTwoLines = (measure: HTMLParagraphElement, text: string): boolean => {
    measure.textContent = text;
    const range = document.createRange();
    range.selectNodeContents(measure);

    return new Set([...range.getClientRects()].map(({ top }) => top)).size <= 2;
};

/** The text with an ellipsis after its last whole word that two lines hold; the text itself when two lines hold it all */
const cutAtWord = (measure: HTMLParagraphElement, text: string): string => {
    if (fitsTwoLines(measure, text)) {
        return text;
    }

    const ends = wordEnds(text);

    // The longest start of the text cut after a word: `low` takes two lines, `high` takes more
    let low = 0;
    let high = ends.length - 1;

    while (high - low > 1) {
        const middle = Math.floor((low + high) / 2);

        if (fitsTwoLines(measure, text.slice(0, ends[middle]))) {
            low = middle;
        } else {
            high = middle;
        }
    }

    // The ellipsis is glued to the last word: when the two do not fit, the cut steps a word back
    for (let at = low; at >= 0; at--) {
        const cut = `${text.slice(0, ends[at])}…`;

        if (fitsTwoLines(measure, cut)) {
            return cut;
        }
    }

    return text;
};

type TileProps = {
    page: RouteMenuItem;
    group: MenuItem;
    list: boolean;
    /** The description cut to two lines; absent when the whole one fits */
    cut?: string;
    /** Goes to the description of the first tile, the sample of the width of every description */
    sample?: Ref<HTMLParagraphElement>;
};

const Tile: FC<TileProps> = ({ page, group, list, cut, sample }) => {
    const Preview = previews[group.name]?.[page.path];

    return (
        <li className={styles.tile}>
            {list ? null : (
                // The preview is a decoration: it takes no focus and answers no pointer, the link of the tile covers it
                <div className={styles.stage} aria-hidden="true" inert>
                    <div className={styles.canvas}>
                        {Preview != null ? <Preview /> : <Sign group={group} name={page.caption} />}
                    </div>
                </div>
            )}
            <Link to={page.path} className={styles.caption} onClick={ignoreRepeatClick}>
                <h2 className={styles.name}>{page.caption}</h2>
                <p ref={sample} className={styles.description} aria-hidden={cut == null ? undefined : true}>
                    {cut ?? page.description}
                </p>
                {cut == null ? null : (
                    // The cut text is for the eye only: the link keeps the whole description in its name
                    <span className={styles.hidden}>{page.description}</span>
                )}
                <i className={`bi bi-arrow-up-right ${styles.arrow}`} aria-hidden="true" />
            </Link>
        </li>
    );
};

/** Page of a group: its pages as tiles, with a filter and a choice between the grid and the list */
const SectionPage: FC<{ group: MenuItem }> = ({ group }) => {
    const titleId = useId();
    const resultsId = useId();
    const findRef = useRef<HTMLInputElement>(null);
    const sampleRef = useRef<HTMLParagraphElement>(null);
    const measureRef = useRef<HTMLParagraphElement>(null);
    const navigationType = useNavigationType();
    const { key: locationKey, state } = useLocation();
    const queryKey = queryStorageKey(group.name);
    // Back returns the page with the scroll offset of the browser: the filter returns with it, from the history entry.
    // An entry without a state of its own (a new address in the same tab) takes the last filter of the group
    const [query, setQuery] = useState(() => (navigationType === "POP" ? entryQuery(state) ?? readQuery(queryKey) : ""));
    const [view, setView] = useStoredState<View>(viewStorageKey, "grid", views);
    const [cuts, setCuts] = useState<ReadonlyMap<string, string>>(noCuts);

    useEffect(() => {
        storeQuery(queryKey, query);
    }, [queryKey, query]);

    // The key of the location is a dependency too: a click on the heading of the open group replaces the entry,
    // and the replacement carries no state until the filter is written into it again
    useEffect(() => {
        storeEntryQuery(query);
    }, [query, locationKey]);
    const isList = view === "list";
    const hasQuery = wordsOf(query).length > 0;

    // The order of the group stays: the search only tells which pages fit the query
    const pages = useMemo(() => {
        const found = new Set(searchRoutes(query).map(page => page.path));

        return group.children.filter(page => found.has(page.path));
    }, [group, query]);

    const total = group.children.length;

    // The ellipsis of the two-line clamp cuts a line inside a word: every description is cut after a whole word first
    useLayoutEffect(() => {
        const sample = sampleRef.current;
        const measure = measureRef.current;

        if (sample == null || measure == null) {
            return;
        }

        const fit = (): void => {
            const next = new Map<string, string>();

            // In the list view of a wide window the description is a plain block, as the measuring element: nothing to cut
            if (getComputedStyle(sample).display !== getComputedStyle(measure).display) {
                measure.style.width = `${sample.getBoundingClientRect().width}px`;

                for (const { path, description } of pages) {
                    const cut = cutAtWord(measure, description);

                    if (cut !== description) {
                        next.set(path, cut);
                    }
                }
            }

            setCuts(current => (current.size === next.size && [...current].every(([path, cut]) => next.get(path) === cut) ? current : next));
        };

        fit();

        let width = sample.getBoundingClientRect().width;
        const observer = new ResizeObserver(() => {
            const next = sample.getBoundingClientRect().width;

            if (next !== width) {
                width = next;
                fit();
            }
        });
        observer.observe(sample);
        void document.fonts.ready.then(fit);

        return () => observer.disconnect();
    }, [pages, isList]);

    return (
        <section className={styles.section} aria-labelledby={titleId}>
            <div className={styles.head}>
                <div className={styles["head__text"]}>
                    <h1 id={titleId} className={styles.title}>
                        {group.caption}
                        <span className={styles.count} aria-hidden="true">
                            {hasQuery ? pages.length : total}
                        </span>
                    </h1>
                    <p className={styles.lead}>{group.description}</p>
                </div>
                <div className={styles.tools}>
                    <div className={styles.find}>
                        <i className={`bi bi-search ${styles["find__icon"]}`} aria-hidden="true" />
                        <input
                            ref={findRef}
                            type="search"
                            className={styles["find__input"]}
                            aria-label={`Search in ${group.caption}`}
                            placeholder={`Search in ${group.caption}`}
                            aria-controls={resultsId}
                            value={query}
                            onChange={event => setQuery(event.target.value)}
                        />
                    </div>
                    <div className={styles.switch} role="group" aria-label="View">
                        <button
                            type="button"
                            className={styles["switch__button"]}
                            aria-label="Grid view"
                            aria-pressed={!isList}
                            onClick={() => setView("grid")}
                        >
                            <i className="bi bi-grid" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            className={styles["switch__button"]}
                            aria-label="List view"
                            aria-pressed={isList}
                            onClick={() => setView("list")}
                        >
                            <i className="bi bi-list" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>
            <div id={resultsId}>
                {pages.length === 0 ? (
                    <div className={styles.empty}>
                        <h2 className={styles["empty__title"]}>No matches</h2>
                        <p className={styles["empty__text"]}>
                            Nothing in {group.caption} matches &ldquo;{query.trim()}&rdquo;.
                        </p>
                        <button
                            type="button"
                            className={styles["empty__action"]}
                            onClick={() => {
                                setQuery("");
                                findRef.current?.focus();
                            }}
                        >
                            {`Show all ${total}`}
                        </button>
                    </div>
                ) : (
                    <ul className={`${styles.tiles}${isList ? ` ${styles["tiles--list"]}` : ""}`} role="list">
                        {pages.map((page, index) => (
                            <Tile
                                key={page.path}
                                page={page}
                                group={group}
                                list={isList}
                                cut={cuts.get(page.path)}
                                sample={index === 0 ? sampleRef : undefined}
                            />
                        ))}
                    </ul>
                )}
            </div>
            <p ref={measureRef} className={styles.measurer} aria-hidden="true" />
            <p className={styles.hidden} role="status">
                {hasQuery ? `${pages.length} of ${total} pages found` : `${total} pages`}
            </p>
        </section>
    );
};

export default SectionPage;
