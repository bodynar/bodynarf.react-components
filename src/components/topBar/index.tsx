import { FC, RefObject } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { findRouteItem, isSectionPage } from "@app/pages/routing";

import { ignoreHeldEnter, ignoreRepeatClick, isMac } from "../../shared/utils";

import styles from "./styles.module.scss";

type TopBarProps = {
    /** Sidebar is collapsed by the user */
    isThin: boolean;

    onToggleThin: () => void;
    onOpenMenu: () => void;
    onOpenSearch: () => void;

    /** The hamburger of the header; the drawer returns the focus to it */
    hamburgerRef: RefObject<HTMLButtonElement | null>;

    /** The menu toggle of the header; it takes the focus after the drawer when the hamburger is hidden */
    collapseButtonRef: RefObject<HTMLButtonElement | null>;

    /** The search button of the header; the search returns the focus to it */
    searchButtonRef: RefObject<HTMLButtonElement | null>;
};

const CrumbSeparator: FC = () => (
    <i className={`bi bi-chevron-right ${styles["crumb__chevron"]}`} aria-hidden="true" />
);

const TopBar: FC<TopBarProps> = ({
    isThin, onToggleThin, onOpenMenu, onOpenSearch, hamburgerRef, collapseButtonRef, searchButtonRef,
}) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const page = findRouteItem(pathname);
    const isHome = page == null || page.path === "/home";
    const isSettingsDisabled = page?.path === "/customization";
    const thinLabel = isThin ? "Show menu" : "Hide menu";
    const shortcut = isMac ? "Meta+K" : "Control+K";

    return (
        <header className={styles.top}>
            <div className={styles["top__left"]}>
                <button
                    ref={hamburgerRef}
                    type="button"
                    className={`${styles["icon-button"]} ${styles.hamburger}`}
                    aria-label="Open navigation menu"
                    onClick={onOpenMenu}
                    onKeyDown={ignoreHeldEnter}
                >
                    <i className="bi bi-list" aria-hidden="true" />
                </button>
                <button
                    ref={collapseButtonRef}
                    type="button"
                    className={`${styles["icon-button"]} ${styles.collapse}`}
                    aria-label={thinLabel}
                    title={thinLabel}
                    aria-expanded={!isThin}
                    aria-controls="site-sidebar"
                    onClick={onToggleThin}
                    onKeyDown={ignoreHeldEnter}
                >
                    <i className={`bi bi-chevron-double-${isThin ? "right" : "left"}`} aria-hidden="true" />
                </button>
                <span className={styles.separator} aria-hidden="true" />
                <nav className={styles.crumbs} aria-label="Breadcrumb">
                    {isHome ? null : (
                        <>
                            {/* Slides under the pointer right after a click on the toggle folds the menu column */}
                            <Link
                                to="/home"
                                className={`${styles.crumb} ${styles["crumb--link"]}`}
                                onClick={ignoreRepeatClick}
                            >
                                Home
                            </Link>
                            <CrumbSeparator />
                        </>
                    )}
                    {/* The page of a group is not repeated as its own crumb */}
                    {page?.group != null && !isSectionPage(page) ? (
                        <>
                            <Link
                                to={page.group.path}
                                className={`${styles.crumb} ${styles["crumb--link"]}`}
                                onClick={ignoreRepeatClick}
                            >
                                {page.group.caption}
                            </Link>
                            <CrumbSeparator />
                        </>
                    ) : null}
                    <strong className={styles["crumb--current"]}>
                        {page?.caption ?? "Home"}
                    </strong>
                </nav>
            </div>
            <div className={styles["top__right"]}>
                <button
                    ref={searchButtonRef}
                    type="button"
                    className={styles.search}
                    aria-label="Quick search"
                    aria-keyshortcuts={shortcut}
                    onClick={onOpenSearch}
                    onKeyDown={ignoreHeldEnter}
                >
                    <i className="bi bi-search" aria-hidden="true" />
                    <span className={styles["search__caption"]}>Quick search</span>
                    <kbd className={styles["search__kbd"]} aria-hidden="true">
                        {isMac ? "⌘K" : "Ctrl+K"}
                    </kbd>
                </button>
                <button
                    type="button"
                    className={styles["icon-button"]}
                    aria-label="Open Display Settings"
                    title="Open Display Settings"
                    disabled={isSettingsDisabled}
                    onClick={() => navigate("/customization")}
                >
                    <i className="bi bi-gear" aria-hidden="true" />
                </button>
            </div>
        </header>
    );
};

export default TopBar;
