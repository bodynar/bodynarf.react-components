import { FC, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";

import Customization from "@app/pages/customization";

import routeList, { findRouteItem, groups, isRootMenuItem } from "@app/pages/routing";
import SectionPage from "@app/pages/section";
import DocPage from "@app/sharedComponents/docPage";
import ErrorBoundary from "@app/sharedComponents/errorBoundary";

import styles from "./style.module.scss";

import Dialog from "../components/dialog";
import QuickSearch from "../components/quickSearch";
import ScrollToAnchor from "../components/scrollToAnchor";
import SideNav from "../components/sideNav";
import { useMenuGroups } from "../components/sideNav/useMenuGroups";
import TopBar from "../components/topBar";
import SuspenseWrapper from "src/components/suspense/pageWithSmartSuspense";
import { SuspenseReadyProvider } from "src/components/suspense/readyProvider";

const siteName = "BBR.Components";

const routes = routeList.flatMap(x => isRootMenuItem(x) ? x.children : [x]);

// The pages of the groups are documents: they get the link back to the section and «previous / next»
const documentPaths = new Set(routeList.flatMap(x => isRootMenuItem(x) ? x.children.map(({ path }) => path) : []));

const App: FC = () => {
    const mainRef = useRef<HTMLElement>(null);
    const searchButtonRef = useRef<HTMLButtonElement>(null);
    const hamburgerRef = useRef<HTMLButtonElement>(null);
    const collapseButtonRef = useRef<HTMLButtonElement>(null);

    // The hamburger is hidden once the window has grown wide;
    // the focus of a closing drawer goes to the menu toggle then
    const drawerReturnRefs = useMemo(() => [hamburgerRef, collapseButtonRef], []);
    const { pathname } = useLocation();
    const [showBackToTop, setShowBackToTop] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [thin, setThin] = useState(false);
    // The address under which a dialog was opened. One for both: they do not open at the same time
    const openedAtUrl = useRef(window.location.href);
    const { collapsedGroups, toggleGroup } = useMenuGroups(pathname);

    // The drawer and the quick search close on route change, unless they were opened after the navigation began:
    // the address changes at once, the page follows as a transition, and the dialog belongs to the new page already
    useEffect(() => {
        if (openedAtUrl.current === window.location.href) {
            return;
        }

        setMenuOpen(false);
        setSearchOpen(false);
    }, [pathname]);

    // The name of the tab follows the page; an address without a page shows the name of the site alone
    useEffect(() => {
        const page = findRouteItem(pathname);

        document.title = page != null ? `${page.caption} · ${siteName}` : siteName;
    }, [pathname]);

    // The column takes the menu back when the window grows wide.
    // 930 px is the breakpoint of the column in the styles; the query mirrors it, so a fractional viewport width
    // falls on one side of it for both
    useEffect(() => {
        const wide = window.matchMedia("not all and (max-width: 930px)");

        const onChange = () => {
            if (wide.matches) {
                setMenuOpen(false);
            }
        };

        wide.addEventListener("change", onChange);

        return () => wide.removeEventListener("change", onChange);
    }, []);

    useEffect(() => {
        const onScroll = () => setShowBackToTop(window.scrollY > 300);

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // HashRouter would turn "#main" into a route, so the link only moves the focus
    const skipToContent = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        mainRef.current?.focus();
    }, []);

    const scrollToTop = useCallback(() => {
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth";

        window.scrollTo({ top: 0, behavior });
    }, []);

    const closeMenu = useCallback(() => setMenuOpen(false), []);
    const openMenu = useCallback(() => {
        openedAtUrl.current = window.location.href;
        setMenuOpen(true);
    }, []);
    const toggleThin = useCallback(() => setThin(x => !x), []);
    const closeSearch = useCallback(() => setSearchOpen(false), []);
    const openSearch = useCallback(() => {
        openedAtUrl.current = window.location.href;
        setSearchOpen(true);
    }, []);

    return (
        <div className={`${styles.shell}${thin ? ` ${styles["shell--thin"]}` : ""}`}>
            <a href="#main" className={styles.skip} onClick={skipToContent}>
                Skip to content
            </a>
            <aside id="site-sidebar" className={styles.sidebar} inert={thin}>
                <SideNav collapsedGroups={collapsedGroups} onToggleGroup={toggleGroup} />
            </aside>
            <TopBar
                isThin={thin}
                onToggleThin={toggleThin}
                onOpenMenu={openMenu}
                onOpenSearch={openSearch}
                hamburgerRef={hamburgerRef}
                collapseButtonRef={collapseButtonRef}
                searchButtonRef={searchButtonRef}
            />
            <main
                id="main"
                ref={mainRef}
                tabIndex={-1}
                className={styles.main}
            >
                <SuspenseReadyProvider>
                    <ScrollToAnchor />

                    {/* The key starts another route clean after a failure */}
                    <ErrorBoundary key={pathname}>
                        <Routes>
                            <Route
                                path="*"
                                element={
                                    <Navigate
                                        to="/home"
                                        replace
                                    />}
                            />
                            {routes.map(({ path, component }) =>
                                <Route
                                    key={path}
                                    path={path}
                                    element={
                                        documentPaths.has(path)
                                            // The link back and «previous / next» stay in place while the page loads
                                            ? (
                                                <DocPage>
                                                    <SuspenseWrapper>
                                                        {component}
                                                    </SuspenseWrapper>
                                                </DocPage>
                                            )
                                            : (
                                                <SuspenseWrapper>
                                                    {component}
                                                </SuspenseWrapper>
                                            )
                                    }
                                />
                            )}
                            {groups.map(group =>
                                <Route
                                    key={group.path}
                                    path={group.path}
                                    element={
                                        <SuspenseWrapper>
                                            {/* Another group is another page: the filter of one does not follow to the other */}
                                            <SectionPage key={group.path} group={group} />
                                        </SuspenseWrapper>
                                    }
                                />
                            )}
                            <Route
                                path="/customization"
                                element={
                                    <SuspenseWrapper>
                                        <Customization />
                                    </SuspenseWrapper>
                                }
                            />
                        </Routes>
                    </ErrorBoundary>
                </SuspenseReadyProvider>
            </main>

            <Dialog
                open={menuOpen}
                variant="drawer"
                title="Menu"
                titleId="mobile-menu-title"
                closeLabel="Close menu"
                onClose={closeMenu}
                returnFocusRef={drawerReturnRefs}
            >
                <SideNav
                    variant="drawer"
                    collapsedGroups={collapsedGroups}
                    onToggleGroup={toggleGroup}
                />
            </Dialog>

            <QuickSearch
                open={searchOpen}
                onOpen={openSearch}
                onClose={closeSearch}
                returnFocusRef={searchButtonRef}
                pageRef={mainRef}
            />

            {showBackToTop ? (
                <button
                    type="button"
                    className={styles["back-to-top"]}
                    aria-label="Back to top"
                    title="Back to top"
                    onClick={scrollToTop}
                >
                    <i className="bi bi-arrow-up" aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
};

export default App;
