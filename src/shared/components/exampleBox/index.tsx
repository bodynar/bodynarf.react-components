import { FC, KeyboardEvent, ReactNode, useId, useState } from "react";

import styles from "./styles.module.scss";

/** View of the example that the frame shows */
type ExampleTab = "result" | "code";

/** Example box props type */
type ExampleBoxProps = {
    /** Live result of the example; omit it when the example has only code */
    result?: ReactNode;

    /** Highlighted code of the example; omit it when the example shows only the result */
    code?: ReactNode;

    /** Settings of the example (size, color, variant, position); they stay visible in both tabs */
    settings?: ReactNode;

    /** The result takes the whole width of the frame */
    wide?: boolean;
};

/**
 * Frame of an example: tabs «Result / Code», the scene with the live result or with the code,
 * and the row of settings above them.
 *
 * Both panels stay in the DOM and the inactive one is hidden: the code is highlighted
 * before the user switches to it, and the highlight does not change the height of the page.
 */
const ExampleBox: FC<ExampleBoxProps> = ({ result, code, settings, wide = false }) => {
    const id = useId();
    const hasResult = result != null;
    const hasCode = code != null;
    const [tab, setTab] = useState<ExampleTab>(hasResult ? "result" : "code");

    const tabs: Array<ExampleTab> = hasResult && hasCode ? ["result", "code"] : [hasResult ? "result" : "code"];

    // Left and right arrows move between the two tabs, as the tabs pattern asks
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (tabs.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) {
            return;
        }

        event.preventDefault();

        const next: ExampleTab = tab === "result" ? "code" : "result";

        setTab(next);
        document.getElementById(`${id}-${next}`)?.focus();
    };

    return (
        <section className={styles.box}>
            {hasCode
                ? (
                    <div className={styles.bar}>
                        <div
                            role="tablist"
                            aria-label="Example view"
                            className={styles.tabs}
                            onKeyDown={onKeyDown}
                        >
                            {tabs.map(name =>
                                <button
                                    key={name}
                                    type="button"
                                    role="tab"
                                    id={`${id}-${name}`}
                                    className={styles.tab}
                                    aria-selected={tab === name}
                                    aria-controls={`${id}-${name}-panel`}
                                    tabIndex={tab === name ? 0 : -1}
                                    onClick={() => setTab(name)}
                                >
                                    {name === "result" ? "Result" : "Code"}
                                </button>
                            )}
                        </div>
                    </div>
                )
                : null
            }
            {settings != null
                ? (
                    <div className={styles.settings}>
                        {settings}
                    </div>
                )
                : null
            }
            {hasResult
                ? (
                    <div
                        id={`${id}-result-panel`}
                        role={hasCode ? "tabpanel" : undefined}
                        aria-labelledby={hasCode ? `${id}-result` : undefined}
                        hidden={tab !== "result"}
                        className={styles.playground}
                    >
                        <div className={wide ? `${styles.demo} ${styles["demo--wide"]}` : styles.demo}>
                            {result}
                        </div>
                    </div>
                )
                : null
            }
            {hasCode
                ? (
                    <div
                        id={`${id}-code-panel`}
                        role="tabpanel"
                        aria-labelledby={`${id}-code`}
                        hidden={tab !== "code"}
                        className={styles.code}
                    >
                        {code}
                    </div>
                )
                : null
            }
        </section>
    );
};

export default ExampleBox;
