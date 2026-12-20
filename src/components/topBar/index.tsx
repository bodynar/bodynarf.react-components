import { FC } from "react";
import { useLocation, useNavigate } from "react-router";

import styles from "./styles.module.scss";

type TopBarProps = {
    /** Sidebar is collapsed by the user */
    isThin: boolean;

    onToggleThin: () => void;
    onOpenMenu: () => void;
};

const TopBar: FC<TopBarProps> = ({ isThin, onToggleThin, onOpenMenu }) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const isSettingsDisabled = pathname === "/customization";
    const thinLabel = isThin ? "Show menu" : "Hide menu";

    return (
        <header className={styles.top}>
            <div className={styles["top__left"]}>
                <button
                    type="button"
                    className={`${styles["icon-button"]} ${styles.hamburger}`}
                    aria-label="Open navigation menu"
                    onClick={onOpenMenu}
                >
                    <i className="bi bi-list" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    className={`${styles["icon-button"]} ${styles.collapse}`}
                    aria-label={thinLabel}
                    title={thinLabel}
                    aria-expanded={!isThin}
                    onClick={onToggleThin}
                >
                    <i className={`bi bi-chevron-double-${isThin ? "right" : "left"}`} aria-hidden="true" />
                </button>
            </div>
            <div className={styles["top__right"]}>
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
