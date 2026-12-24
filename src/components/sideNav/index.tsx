import { CSSProperties, FC, useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router";

import { dependencies, devDependencies } from "package.json";

import { findRouteItem, FlatRoute, groups, MenuItem, rootPages, RouteMenuItem } from "@app/pages/routing";

import { ignoreHeldEnter, ignoreRepeatClick, isFirstClick } from "../../shared/utils";

import bulmaLogo from "@app/assets/logos/Bulma Icon.svg";
import githubLogo from "@app/assets/logos/github Icon.svg";
import npmLogo from "@app/assets/logos/npm Icon.svg";
import reactLogo from "@app/assets/logos/React-icon.svg";

import styles from "./styles.module.scss";

type SideNavProps = {
    collapsedGroups: Readonly<Record<string, boolean>>;

    onToggleGroup: (name: string) => void;

    /** `drawer` is the mobile panel: no brand block, taller rows */
    variant?: "column" | "drawer";
};

/** component lib version */
const packageVersion = dependencies["@bodynarf/react.components"];

/** component lib version (major.minor only) */
const packageVersionShort = packageVersion.split(".").slice(0, 2).join(".");

/** bulma css lib version */
const bulmaVersion = devDependencies.bulma.replace(/^\D+/, "");

const rootPageIcons: Record<string, string> = {
    "/home": "bi-house",
    "/installation": "bi-download",
    "/changelog": "bi-clock-history",
};

const footerLinks = [
    { label: "GitHub", href: "https://github.com/bodynar/bodynarf.react-components", logo: githubLogo },
    { label: "npm", href: "https://www.npmjs.com/package/@bodynarf/react.components", logo: npmLogo },
    { label: "Bulma", href: "https://bulma.io/", logo: bulmaLogo },
    { label: "React", href: "https://react.dev/", logo: reactLogo },
];

/** Label of a page added or updated in the current version */
const versionLabel = ({ createVersion, updateVersion }: RouteMenuItem): "new" | "updated" | undefined => {
    if (createVersion === packageVersionShort) {
        return "new";
    }

    return updateVersion === packageVersionShort ? "updated" : undefined;
};

const RootPageLink: FC<{ page: FlatRoute; isActive: boolean }> = ({ page, isActive }) => {
    const className = `${styles["nav-link"]}${isActive ? ` ${styles["nav-link--active"]}` : ""}`;

    return (
        // The list scrolls to the active link after a click: the second press of a double click lands on another row
        <Link
            to={page.path}
            className={className}
            aria-current={isActive ? "page" : undefined}
            onClick={ignoreRepeatClick}
        >
            <i
                className={`bi ${rootPageIcons[page.path]} ${styles["nav-link__icon"]}`}
                aria-hidden="true"
            />
            <span className={styles["nav-link__caption"]}>{page.caption}</span>
        </Link>
    );
};

const GroupPageLink: FC<{ page: RouteMenuItem; isActive: boolean }> = ({ page, isActive }) => {
    const label = versionLabel(page);
    const className = `${styles["nav-item"]}${isActive ? ` ${styles["nav-item--active"]}` : ""}`;
    const labelClassName = `${styles.label} ${label === "new" ? styles["label--new"] : styles["label--updated"]}`;

    return (
        <li>
            <Link
                to={page.path}
                className={className}
                aria-current={isActive ? "page" : undefined}
                onClick={ignoreRepeatClick}
            >
                <span className={styles["nav-item__caption"]}>{page.caption}</span>
                {label != null ? (
                    <small className={labelClassName}>
                        <span aria-hidden="true">{label === "new" ? "NEW" : "UPD"}</span>
                        <span className={styles["label__text"]}>
                            {label === "new" ? "New in this version" : "Updated in this version"}
                        </span>
                    </small>
                ) : null}
            </Link>
        </li>
    );
};

type NavGroupProps = {
    group: MenuItem;

    /** Path of the open page, as it is written in the registry */
    activePath: string | undefined;

    /** The page of this group is the open page */
    isActive: boolean;

    /** A page of this group is the open page */
    isCurrent: boolean;

    collapsed: boolean;
    onToggle: (name: string) => void;

    /** The column and the drawer can be in the document at the same time */
    idPrefix: string;
};

const NavGroup: FC<NavGroupProps> = ({ group, activePath, isActive, isCurrent, collapsed, onToggle, idPrefix }) => {
    const listId = `${idPrefix}-${group.name}`;
    const className = [
        styles.group,
        collapsed ? styles["group--collapsed"] : "",
        isActive ? styles["group--active"] : "",
        isCurrent && !isActive ? styles["group--current"] : "",
    ].filter(Boolean).join(" ");

    return (
        <div className={className}>
            <div className={styles["group__head"]}>
                {/* The list scrolls to the active row after a click: the second press of a double click lands on no other row */}
                <Link
                    to={group.path}
                    className={styles["group__link"]}
                    aria-current={isActive ? "page" : undefined}
                    onClick={ignoreRepeatClick}
                >
                    <span className={styles["group__caption"]}>{group.caption}</span>
                    <small className={styles["group__count"]}>{group.children.length}</small>
                </Link>
                <button
                    type="button"
                    className={styles["group__toggle"]}
                    aria-expanded={!collapsed}
                    aria-controls={listId}
                    aria-label={collapsed ? `Expand ${group.caption}` : `Collapse ${group.caption}`}
                    onKeyDown={ignoreHeldEnter}
                    onClick={event => {
                        if (isFirstClick(event)) {
                            onToggle(group.name);
                        }
                    }}
                >
                    <i
                        className={`bi bi-chevron-down ${styles["group__chevron"]}`}
                        aria-hidden="true"
                    />
                </button>
            </div>
            <ul id={listId} className={styles["group__items"]} role="list" hidden={collapsed}>
                {group.children.map(page =>
                    <GroupPageLink
                        key={page.path}
                        page={page}
                        isActive={page.path === activePath}
                    />
                )}
            </ul>
        </div>
    );
};

type OpenPagePlace = {
    /** Edges of the open page, counted from the top of the content */
    startTop: number;
    startBottom: number;
    /** Edges of its link, counted from the top of the column */
    linkTop: number;
    linkBottom: number;
    /** The list of the open group, when the open page is the group itself */
    groupList: HTMLElement | null;
};

/** Place of the open page in the column: its link and, for a group page, the list of the group. Null when there is nothing to show */
const openPagePlace = (nav: HTMLElement): OpenPagePlace | null => {
    const activeLink = nav.querySelector<HTMLElement>('[aria-current="page"]');

    if (activeLink == null || nav.clientHeight === 0 || activeLink.offsetHeight === 0) {
        return null;
    }

    const navTop = nav.getBoundingClientRect().top;
    const linkTop = activeLink.getBoundingClientRect().top - navTop;
    const linkBottom = linkTop + activeLink.offsetHeight;
    // The page of a group is the heading of its list: the heading counts together with the open pages under it
    const toggle = activeLink.nextElementSibling;
    const groupList = toggle?.getAttribute("aria-expanded") === "true"
        ? document.getElementById(toggle.getAttribute("aria-controls") ?? "")
        : null;
    const endTop = groupList?.getBoundingClientRect().bottom ?? activeLink.getBoundingClientRect().bottom;
    // The same edges when the list is scrolled to its start
    const startTop = nav.scrollTop + linkTop;
    const startBottom = nav.scrollTop + endTop - navTop;

    return { linkTop, linkBottom, startTop, startBottom, groupList };
};

/** Whether the column shows any part of the open page at a scroll of it */
const showsPageAt = (place: OpenPagePlace | null, top: number, height: number): boolean => place != null
    && place.startBottom >= top
    && place.startTop <= top + height;

/** Whether the column shows any part of the open page */
const showsOpenPage = (nav: HTMLElement): boolean => showsPageAt(openPagePlace(nav), nav.scrollTop, nav.clientHeight);

/** The column at a scroll of it: the place of the open page counts from the start of the content */
type SeenColumn = { place: OpenPagePlace | null; top: number; max: number; height: number };

/** Whether the hand could move the column from the place it was seen at with the rest of its way: an unknown way could */
const couldHandMove = (seen: SeenColumn, rest: number): boolean => {
    // The end of the column can lie two pixels short of the maximum counted in whole pixels: such room is none
    const room = rest < 0 ? seen.top : seen.max - seen.top;

    return Number.isNaN(rest) || (rest !== 0 && room > 2);
};

/** What a scroll to the open page did */
type ScrollOutcome = "scrolled" | "in place" | "none";

/** Scrolls the column to the open page with the list of its group; "none" when there is nothing to show, "in place" when the column would not move */
const scrollActiveIntoView = (nav: HTMLElement, behavior: ScrollBehavior, keepPlace = false): ScrollOutcome => {
    const place = openPagePlace(nav);

    if (place == null) {
        return "none";
    }

    const { linkTop, linkBottom, startTop, startBottom, groupList } = place;
    const margin = 12;

    // The place of the hand stands while the link of the open page is in view with its margins
    if (keepPlace && linkTop >= margin && linkBottom <= nav.clientHeight - margin) {
        return "in place";
    }

    let top: number | undefined;

    // The first rows are shown at the start of the list and not a few pixels lower
    if (startTop >= margin && startBottom <= nav.clientHeight - margin) {
        top = 0;
    } else if (linkTop < margin) {
        top = nav.scrollTop + linkTop - margin;
    } else if (groupList != null) {
        // The heading of an open group does not stay at the bottom edge over cut pages: it goes to the top edge,
        // and its pages follow under it. A group longer than the column keeps the start of the list, as long as
        // its heading is seen there
        const fits = startBottom - startTop <= nav.clientHeight - 2 * margin;
        const seenFromStart = startTop + (linkBottom - linkTop) <= nav.clientHeight - margin;

        top = fits || !seenFromStart ? startTop - margin : 0;
    } else if (linkBottom > nav.clientHeight - margin) {
        top = nav.scrollTop + linkBottom - nav.clientHeight + margin;
    }

    // The browser clamps a top beyond or before the content: a call that would leave the column where it is is no scroll
    const target = top == null
        ? nav.scrollTop
        : Math.max(0, Math.min(top, nav.scrollHeight - nav.clientHeight));

    if (target === nav.scrollTop) {
        return "in place";
    }

    nav.scrollTo({ top: target, behavior });

    return "scrolled";
};

/** How long a scroll of the hand can be on its way: its events follow one another closer than this */
const handScrollSettlesWithin = 300;

/** Scroll of the column by one press of an arrow key */
const arrowScroll = 40;

const pageScroll = (nav: HTMLElement): number => nav.clientHeight * 0.875;

/** How far a key moves the scroll of the column towards its end: null when the control in the focus takes the key, NaN when its way is not known */
const keyScrolls: Readonly<Record<string, ((nav: HTMLElement, event: KeyboardEvent) => number | null) | undefined>> = {
    Home: nav => -nav.scrollTop,
    ArrowUp: () => -arrowScroll,
    PageUp: nav => -pageScroll(nav),
    ArrowDown: () => arrowScroll,
    PageDown: pageScroll,
    " ": (nav, event) => {
        // Space presses a button in the focus; with Shift it scrolls to the start
        if (event.target instanceof HTMLButtonElement) {
            return null;
        }

        return event.shiftKey ? -pageScroll(nav) : pageScroll(nav);
    },
    // Tab moves the focus to a link of either side
    Tab: () => Number.NaN,
    End: nav => nav.scrollHeight - nav.clientHeight - nav.scrollTop
};

/** Site menu: brand, pages of the root, collapsible groups and project links */
const SideNav: FC<SideNavProps> = ({ collapsedGroups, onToggleGroup, variant = "column" }) => {
    const { pathname } = useLocation();
    const navRef = useRef<HTMLElement>(null);
    const hasScrolled = useRef(false);
    /** Whether the column shows the open page at its current scroll */
    const shown = useRef(false);
    /** Whether a smooth scroll is still on its way: its middle positions are not the hand's work */
    const smoothPending = useRef(false);
    /** Ends a smooth scroll when its scroll events have died down; shared with the navigation, which clears the timer of an earlier scroll */
    const settleTimer = useRef<number | undefined>(undefined);
    /** Whether the column stands where the hand scrolled it: after a change of size its place is kept while the open page is in view */
    const atHandPlace = useRef(false);
    /** Time of the last input of the hand in the column and of the scroll events that followed it */
    const handAt = useRef(Number.NEGATIVE_INFINITY);
    /** How far the column still moves towards its end by the scroll of the hand: NaN when its way is not known */
    const handRest = useRef(Number.NaN);
    const isDrawer = variant === "drawer";
    const activePage = findRouteItem(pathname);
    const activePath = activePage?.path;
    const activeGroup = activePage?.group;
    const isHiddenInGroup = activeGroup != null && collapsedGroups[activeGroup.name] === true;

    // The first scroll is instant, so that nothing moves right after the page or the drawer opens
    useLayoutEffect(() => {
        const nav = navRef.current;

        if (nav == null) {
            return;
        }

        const isSmooth = hasScrolled.current
            && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const outcome = scrollActiveIntoView(nav, isSmooth ? "smooth" : "instant");

        // A smooth scroll on its way reports its place by its scroll events
        smoothPending.current = isSmooth && outcome === "scrolled";

        // The timer of an earlier scroll must not end the scroll asked now
        window.clearTimeout(settleTimer.current);

        if (outcome !== "none") {
            hasScrolled.current = true;
        }

        // The column stands where the navigation put it, not where the hand left it
        if (outcome === "scrolled") {
            atHandPlace.current = false;
            handAt.current = Number.NEGATIVE_INFINITY;
        }

        if (!smoothPending.current) {
            shown.current = showsOpenPage(nav);
        }
    }, [pathname, isHiddenInGroup]);

    // A group folded or unfolded by hand moves the rows without a scroll event
    useLayoutEffect(() => {
        const nav = navRef.current;

        shown.current = nav != null && showsOpenPage(nav);
    }, [collapsedGroups]);

    // After a change of size the column has another height and other rows: an open page out of sight is shown again
    useLayoutEffect(() => {
        const nav = navRef.current;

        if (nav == null) {
            return;
        }

        let wasShown = nav.clientHeight > 0;
        let resizing = false;
        let releaseFrame = 0;
        /** Whether a scroll event was left out under the mark: the column is read again when the mark is over */
        let swallowed = false;

        // The column as it was seen at its last scroll: the scroll of a wheel is already applied when its event comes
        const seeColumn = (): SeenColumn => ({
            place: openPagePlace(nav),
            top: nav.scrollTop,
            max: nav.scrollHeight - nav.clientHeight,
            height: nav.clientHeight
        });

        let seen = seeColumn();

        // Whether the scroll of the hand takes the open page out of view in the column as it was seen last
        const handTakesPageAway = (): boolean => {
            if (seen.place == null) {
                return false;
            }

            // The way of the hand is not known: the column is left to it
            if (Number.isNaN(handRest.current)) {
                return true;
            }

            return !showsPageAt(seen.place, Math.max(0, Math.min(seen.top + handRest.current, seen.max)), seen.height);
        };

        // How far an input in the column moves its scroll towards its end: null when it cannot, NaN when its way is not known
        const scrollOfInput = (event: Event): number | null => {
            if (event instanceof WheelEvent) {
                // Ctrl with the wheel zooms the page; a wheel in lines or in pages has no length in pixels
                return event.ctrlKey ? null : event.deltaMode === 0 ? event.deltaY : Number.NaN;
            }

            if (event instanceof KeyboardEvent) {
                return keyScrolls[event.key]?.(nav, event) ?? null;
            }

            const pointer = event as PointerEvent;

            // The scrollbar of the column lies outside its client box, on the right
            const onScrollbar = event.target === nav && pointer.offsetX >= nav.clientWidth;

            return pointer.pointerType !== "mouse" || onScrollbar ? Number.NaN : null;
        };

        const onHandInput = (event: Event): void => {
            const scroll = scrollOfInput(event);

            // While a smooth scroll of the code is on its way the column arrives where the code sent it: the input is no work of the hand
            if (scroll != null && !smoothPending.current) {
                handAt.current = event.timeStamp;
                handRest.current = scroll;
            }
        };

        const onWindowResize = (): void => {
            resizing = true;
            // A column whose box stayed the same gets no notification below: the mark lives two frames only
            window.cancelAnimationFrame(releaseFrame);
            releaseFrame = requestAnimationFrame(() => {
                releaseFrame = requestAnimationFrame(() => {
                    resizing = false;

                    // A scroll left out under the mark is read now, when no change of the box has done it
                    if (swallowed) {
                        swallowed = false;
                        onScroll();
                    }
                });
            });
        };

        const onScroll = (event?: Event): void => {
            // A move of the column that follows an input of the hand leaves it at the place of the hand.
            // A tick of the wheel and a change of size can land in one frame: the tick is seen under the mark too
            if (event != null && nav.scrollTop !== seen.top && !smoothPending.current && event.timeStamp - handAt.current <= handScrollSettlesWithin) {
                // Under the mark the move can be the clamp of the browser to the new rows: an input that could not move the column did not
                if (!resizing || couldHandMove(seen, handRest.current)) {
                    atHandPlace.current = true;
                }
            }

            // A scroll event while a change of size is under way can be the browser's clamp to the new rows:
            // the rest of the hand is not touched, and the column is read when the mark is over
            if (resizing) {
                swallowed = true;
                return;
            }

            // The scroll of the hand is still on its way: what has come is taken off its rest
            if (event != null && event.timeStamp - handAt.current <= handScrollSettlesWithin) {
                handAt.current = event.timeStamp;
                handRest.current -= nav.scrollTop - seen.top;
            }

            seen = seeColumn();
            shown.current = showsPageAt(seen.place, seen.top, seen.height);
            // The scroll has settled: a smooth scroll that did not arrive was interrupted by hand
            window.clearTimeout(settleTimer.current);
            settleTimer.current = window.setTimeout(() => {
                smoothPending.current = false;
            }, 200);
        };

        const observer = new ResizeObserver(() => {
            // A scroll of the hand still on its way is left to the hand while it takes the open page out of view
            const byHand = performance.now() - handAt.current <= handScrollSettlesWithin && handTakesPageAway();
            // A column shown again could have missed a navigation while it was hidden: it is scrolled without the check
            const scrolledByHand = wasShown && !smoothPending.current && (byHand || !shown.current);
            // The place of the hand stands after a change of size while the open page is in view with its margins
            const keepPlace = wasShown && atHandPlace.current;

            wasShown = nav.clientHeight > 0;
            smoothPending.current = false;
            resizing = false;
            swallowed = false;

            if (!scrolledByHand && scrollActiveIntoView(nav, "instant", keepPlace) === "scrolled") {
                hasScrolled.current = true;
                atHandPlace.current = false;
                // The fix has placed the column: the scroll of the hand is over
                handAt.current = Number.NEGATIVE_INFINITY;
            }

            onScroll();
        });

        observer.observe(nav);
        nav.addEventListener("scroll", onScroll, { passive: true });
        nav.addEventListener("wheel", onHandInput, { passive: true });
        nav.addEventListener("keydown", onHandInput);
        nav.addEventListener("pointerdown", onHandInput);
        window.addEventListener("resize", onWindowResize);

        return () => {
            observer.disconnect();
            nav.removeEventListener("scroll", onScroll);
            nav.removeEventListener("wheel", onHandInput);
            nav.removeEventListener("keydown", onHandInput);
            nav.removeEventListener("pointerdown", onHandInput);
            window.removeEventListener("resize", onWindowResize);
            window.cancelAnimationFrame(releaseFrame);
            window.clearTimeout(settleTimer.current);
        };
    }, []);

    return (
        <div className={`${styles.nav}${isDrawer ? ` ${styles["nav--drawer"]}` : ""}`}>
            {isDrawer ? null : (
                // The brand slides under the pointer when the column unfolds after a click on the header toggle
                <Link to="/home" className={styles.brand} onClick={ignoreRepeatClick}>
                    <span className={styles["brand__sign"]} aria-hidden="true">
                        B
                    </span>
                    <span className={styles["brand__text"]}>
                        <span className={styles["brand__name"]}>BBR.Components</span>
                        <span className={styles["brand__meta"]}>
                            {`v${packageVersion} · Bulma ${bulmaVersion}`}
                        </span>
                    </span>
                </Link>
            )}
            <nav
                ref={navRef}
                className={styles["side-nav"]}
                aria-label="Sections"
            >
                {rootPages.map(page =>
                    <RootPageLink
                        key={page.path}
                        page={page}
                        isActive={page.path === activePath}
                    />
                )}
                {groups.map(group =>
                    <NavGroup
                        key={group.name}
                        idPrefix={`menu-${variant}`}
                        group={group}
                        activePath={activePath}
                        isActive={activePath === group.path}
                        isCurrent={activeGroup?.name === group.name}
                        collapsed={collapsedGroups[group.name] ?? false}
                        onToggle={onToggleGroup}
                    />
                )}
            </nav>
            <div className={styles.footer}>
                {footerLinks.map(({ label, href, logo }) =>
                    <a
                        key={href}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${label} (opens in a new tab)`}
                        className={styles["footer__link"]}
                        style={{ "--logo": `url("${logo}")` } as CSSProperties}
                    >
                        <img src={logo} alt="" className={styles["footer__icon"]} />
                    </a>
                )}
            </div>
        </div>
    );
};

export default SideNav;
