import { useState, type ReactNode } from "react";
import { useResource } from "./resources";
import styles from "./styles.module.scss";

export const Glyph = ({ name }: { name: string }) => <i aria-hidden="true" className={"bi bi-" + name} />;

export const Copy = ({ text, label }: { text: string; label: string }) => {
    const [status, setStatus] = useState("");
    return (
        <span className={styles.copy}>
            <button
                type="button"
                className={styles.button}
                onClick={async () => {
                    try {
                        await navigator.clipboard.writeText(text);
                        setStatus("Copied");
                    } catch {
                        setStatus("Copy failed. Select the text manually.");
                    }
                }}
                onBlur={() => setStatus("")}
            >
                <Glyph name={status === "Copied" ? "check2" : "clipboard"} />
                {status === "Copied" ? status : label}
            </button>
            <span role="status" className={status === "Copied" ? "is-sr-only" : ""}>
                {status}
            </span>
        </span>
    );
};

export const Resource = <T,>({
    url,
    parse,
    children
}: {
    url: string;
    parse: (text: string) => T;
    children: (data: T) => ReactNode;
}) => {
    const { data, error, retry } = useResource(url, parse);
    if (error)
        return (
            <div role="alert" className={styles.bar}>
                {error}
                <button type="button" className={styles.button} onClick={retry}>
                    Retry
                </button>
            </div>
        );
    return data === undefined ? <p role="status">Loading documentation…</p> : <>{children(data)}</>;
};

export const FileText = ({ url, children }: { url: string; children: (data: string) => ReactNode }) => (
    <Resource url={url} parse={identity}>
        {children}
    </Resource>
);
const identity = (text: string) => text;

export const External = ({ url, children }: { url: string; children: ReactNode }) => (
    <a className={styles.link} href={url} target="_blank" rel="noreferrer">
        {children} <Glyph name="box-arrow-up-right" />
        <span className="is-sr-only"> (opens in a new tab)</span>
    </a>
);
