import { CSSProperties, FC, useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router";

import { dependencies, devDependencies } from "package.json";

import routeList, { findRouteItem, isRootMenuItem, MenuItem, RouteMenuItem } from "@app/pages/routing";

import { ignoreRepeatClick, isFirstClick } from "../../shared/utils";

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

const rootPages = routeList.filter((item): item is RouteMenuItem => !isRootMenuItem(item));

const groups = routeList.filter(isRootMenuItem);

const rootPageIcons: Record<string, string> = {
    "/home": "bi-house",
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

const RootPageLink: FC<{ page: RouteMenuItem; isActive: boolean }> = ({ page, isActive }) => {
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

    collapsed: boolean;
    onToggle: (name: string) => void;

    /** The column and the drawer can be in the document at the same time */
    idPrefix: string;
};

const NavGroup: FC<NavGroupProps> = ({ group, activePath, collapsed, onToggle, idPrefix }) => {
    const listId = `${idPrefix}-${group.name}`;
    const className = `${styles.group}${collapsed ? ` ${styles["group--collapsed"]}` : ""}`;

    // The list scrolls to the active link after a click: a second press landing on the toggle must not fold the group
    return (
        <div className={className}>
            <button
                type="button"
                className={styles["group__toggle"]}
                aria-expanded={!collapsed}
                aria-controls={listId}
                onClick={event => {
                    if (isFirstClick(event)) {
                        onToggle(group.name);
                    }
                }}
            >
                <span className={styles["group__caption"]}>{group.caption}</span>
                <small className={styles["group__count"]}>{group.children.length}</small>
                <i
                    className={`bi bi-chevron-down ${styles["group__chevron"]}`}
                    aria-hidden="true"
                />
            </button>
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

/** Site menu: brand, pages of the root, collapsible groups and project links */
const SideNav: FC<SideNavProps> = ({ collapsedGroups, onToggleGroup, variant = "column" }) => {
    const { pathname } = useLocation();
    const navRef = useRef<HTMLElement>(null);
    const hasScrolled = useRef(false);
    const isDrawer = variant === "drawer";
    const activePage = findRouteItem(pathname);
    const activePath = activePage?.path;
    const activeGroup = activePage?.group;
    const isHiddenInGroup = activeGroup != null && collapsedGroups[activeGroup.name] === true;

    // The first scroll is instant, so that nothing moves right after the page or the drawer opens
    useLayoutEffect(() => {
        const nav = navRef.current;
        const activeLink = nav?.querySelector<HTMLElement>('[aria-current="page"]');

        if (nav == null || activeLink == null || nav.clientHeight === 0 || activeLink.offsetHeight === 0) {
            return;
        }

        const linkTop = activeLink.getBoundingClientRect().top - nav.getBoundingClientRect().top;
        const linkBottom = linkTop + activeLink.offsetHeight;
        // The same edges when the list is scrolled to its start
        const startTop = nav.scrollTop + linkTop;
        const startBottom = startTop + activeLink.offsetHeight;
        const margin = 12;

        let top: number | undefined;

        // The first rows are shown at the start of the list and not a few pixels lower
        if (startTop >= margin && startBottom <= nav.clientHeight - margin) {
            top = 0;
        } else if (linkTop < margin) {
            top = nav.scrollTop + linkTop - margin;
        } else if (linkBottom > nav.clientHeight - margin) {
            top = nav.scrollTop + linkBottom - nav.clientHeight + margin;
        }

        const isSmooth = hasScrolled.current
            && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        hasScrolled.current = true;

        if (top !== undefined) {
            nav.scrollTo({ top, behavior: isSmooth ? "smooth" : "instant" });
        }
    }, [pathname, isHiddenInGroup]);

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
