import { FC, useCallback, useEffect, useMemo, useRef } from "react";

import { BundledLanguage } from "shiki";

import { Button, ButtonStyle } from "@bodynarf/react.components";
import Icon from "@bodynarf/react.components/components/icon";
import { useClipboard } from "@bodynarf/react.components/hooks";

import { getHighlightedCode } from "./shikiResource";

import styles from "./styles.module.scss";

/** Props type of `CodeExample` */
type CodeExampleProps = {
    /** Code to highlight */
    code: string;

    /**
     * Highlight language
     * @default tsx
     */
    language?: BundledLanguage;

    /**
     * Hide language name
     * @default false
     */
    hideLanguage?: boolean;
};

/** Code example with highlight and copy button */
const CodeExample: FC<CodeExampleProps> = ({
    code,
    language = "tsx",
    hideLanguage = false,
}) => {
    const { copy, copied } = useClipboard(3000);
    const root = useRef<HTMLDivElement>(null);
    const status = useRef<HTMLDivElement>(null);
    const statusFocused = useRef(false);

    const onCopyBtnClick = useCallback(() => {
        copy(code);
    }, [copy, code]);

    // The click removes the copy button: the block in its place keeps the keyboard focus and gives it back
    useEffect(() => {
        if (copied) {
            status.current?.focus({ preventScroll: true });
        } else if (statusFocused.current) {
            statusFocused.current = false;
            root.current?.querySelector("button")?.focus({ preventScroll: true });
        }
    }, [copied]);

    // 🚀 Suspense here
    const codeInHtml = getHighlightedCode(code, language);

    // The same object while the code is the same: a new one would make React set innerHTML again
    const html = useMemo(() => ({ __html: codeInHtml }), [codeInHtml]);

    return (
        <div ref={root} className={styles["code-example"]}>
            {!hideLanguage && !copied &&
                <span className={`is-size-7 is-italic ${styles["lang-name"]}`}>
                    {language}
                </span>
            }

            {!copied &&
                <Button
                    style={ButtonStyle.Text}
                    icon={{ name: "clipboard" }}
                    onClick={onCopyBtnClick}
                    className={styles["copy-btn"]}
                    title={`Copy to clipboard ${language} code`}
                />
            }

            {!!copied &&
                <div
                    ref={status}
                    tabIndex={-1}
                    className={styles["copied-block"]}
                    onFocus={() => { statusFocused.current = true; }}
                    onBlur={() => { statusFocused.current = false; }}
                >
                    <span className="is-size-7">
                        Copied!
                    </span>
                    <Icon name="clipboard-check" className={styles["copied-icon"]} />
                </div>
            }

            <div
                className={styles["code-container"]}
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={html}
            />
        </div>
    );
};

export default CodeExample;
