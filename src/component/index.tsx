import { FC, MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";

import Customization from "@app/pages/customization";

import routeList, { isRootMenuItem } from "@app/pages/routing";

import styles from "./style.module.scss";

import LeftMenu from "../components/leftMenu";
import MobileMenu from "../components/mobileMenu";
import ScrollToAnchor from "../components/scrollToAnchor";
import TopBar from "../components/topBar";
import SuspenseWrapper from "src/components/suspense/pageWithSmartSuspense";
import { SuspenseReadyProvider } from "src/components/suspense/readyProvider";

const routes = routeList.flatMap(x => isRootMenuItem(x) ? x.children : [x]);

const App: FC = () => {
    const mainRef = useRef<HTMLElement>(null);
    const { pathname } = useLocation();
    const [showBackToTop, setShowBackToTop] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [thin, setThin] = useState(false);

    // Close mobile menu on route change
    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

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
    const openMenu = useCallback(() => setMenuOpen(true), []);
    const toggleThin = useCallback(() => setThin(x => !x), []);

    return (
        <div className={`${styles.shell}${thin ? ` ${styles["shell--thin"]}` : ""}`}>
            <a href="#main" className={styles.skip} onClick={skipToContent}>
                Skip to content
            </a>
            <aside className={styles.sidebar} inert={thin}>
                <div className={styles["sidebar__content"]}>
                    <LeftMenu />
                </div>
            </aside>
            <TopBar
                isThin={thin}
                onToggleThin={toggleThin}
                onOpenMenu={openMenu}
            />
            <main
                id="main"
                ref={mainRef}
                tabIndex={-1}
                className={styles.main}
            >
                <SuspenseReadyProvider>
                    <ScrollToAnchor />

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
                                    <SuspenseWrapper>
                                        {component}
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
                </SuspenseReadyProvider>
            </main>

            <MobileMenu open={menuOpen} onClose={closeMenu}>
                <LeftMenu />
            </MobileMenu>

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
