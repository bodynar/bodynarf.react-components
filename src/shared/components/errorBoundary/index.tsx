import { Component, FC, ReactNode } from "react";

import { LS_KEYS } from "@app/pages/customization/constants";

import styles from "./styles.module.scss";

type Props = { children: ReactNode };

type State = { failed: boolean };

const demoKeys = ["demo-key", "demo-wizard-step", "demo-name"];

// Keys of this site; a site on the same origin which uses one of the three plain names of the demos loses that record too
const isOwnKey = (key: string): boolean => key.startsWith("bbr-")
    || key === LS_KEYS.sizes
    || key === LS_KEYS.colors
    || demoKeys.includes(key);

const reload = (): void => window.location.reload();

// Each storage apart: one that is blocked or refuses does not stop the other
const resetStorage = (get: () => Storage): void => {
    try {
        for (const key of Object.keys(get()).filter(isOwnKey)) {
            get().removeItem(key);
        }
    } catch {
        // Nothing could be reset there
    }
};

const resetLocalSettings = (): void => {
    resetStorage(() => window.localStorage);
    resetStorage(() => window.sessionStorage);
    reload();
};

const Fallback: FC = () => (
    <section className={styles.card} role="alert">
        <h1 className={styles.title}>Something went wrong</h1>
        <p className={styles.text}>
            The page failed to render. Old settings kept in this browser can be the cause.
        </p>
        <div className={styles.actions}>
            <button type="button" className={styles.action} onClick={reload}>
                Reload the page
            </button>
            <button type="button" className={`${styles.action} ${styles["action--quiet"]}`} onClick={resetLocalSettings}>
                Reset local settings and reload
            </button>
        </div>
    </section>
);

/** A page that fails to render shows a way out instead of taking the whole site down */
class ErrorBoundary extends Component<Props, State> {
    static getDerivedStateFromError(): State {
        return { failed: true };
    }

    constructor(props: Props) {
        super(props);

        this.state = { failed: false };
    }

    render(): ReactNode {
        const { failed } = this.state;
        const { children } = this.props;

        return failed ? <Fallback /> : children;
    }
}

export default ErrorBoundary;
