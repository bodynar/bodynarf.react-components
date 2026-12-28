import { Suspense, useState } from "react";
import { Link, useSearchParams } from "react-router";
import CodeExample from "@app/sharedComponents/codeExample";
import patterns from "../../../patterns/index.json";
import type { CatalogEntry } from "../../shared/validate";
import { External, FileText, Glyph, Resource } from "./shared";
import { base, library, decodeCatalog } from "./resources";
import styles from "./styles.module.scss";

type Pattern = (typeof patterns)[number];
const Example = ({ pattern, entries }: { pattern: Pattern; entries: CatalogEntry[] }) => {
    const [reset, setReset] = useState(0);
    const [code, setCode] = useState(false);
    const url = library + "patterns/" + pattern.id;
    return (
        <div className={styles.stack}>
            <section className={styles.panel} aria-label={pattern.title}>
                <div className={styles.toolbar}>
                    <div className={styles.actions}>
                        <button
                            className={styles.button}
                            aria-pressed={!code}
                            type="button"
                            onClick={() => setCode(false)}
                        >
                            <Glyph name="play" />
                            Result
                        </button>
                        <button
                            className={styles.button}
                            aria-pressed={code}
                            type="button"
                            onClick={() => setCode(true)}
                        >
                            <Glyph name="code-slash" />
                            Code
                        </button>
                    </div>
                    {code ? (
                        <External url={url + ".tsx"}>TSX file</External>
                    ) : (
                        <button className={styles.button} type="button" onClick={() => setReset((n) => n + 1)}>
                            <Glyph name="arrow-counterclockwise" />
                            Reset
                        </button>
                    )}
                </div>
                {/* Only known bundled patterns run inside this document. The source viewer is plain text. */}
                {/* eslint-disable-next-line react/iframe-missing-sandbox */}
                <iframe
                    hidden={code}
                    className={styles.frame}
                    key={reset}
                    title={pattern.title}
                    src={base + "preview.html?pattern=" + pattern.id}
                />
                {code ? (
                    <FileText url={url + ".tsx"}>
                        {(source) => (
                            <Suspense fallback={<p role="status">Preparing TSX…</p>}>
                                <CodeExample code={source} />
                            </Suspense>
                        )}
                    </FileText>
                ) : null}
            </section>
            <section>
                <div className={styles.bar}>
                    <h2>{pattern.title}</h2>
                    <External url={url + ".md"}>Markdown</External>
                </div>
                <div className={styles.links}>
                    {pattern.related.map((name) => {
                        const entry = entries.find((e) => e.exportName === name);
                        return entry ? (
                            <Link key={name} className={styles.tag} to={"/ai-native/llms?file=" + entry.id}>
                                {name}
                            </Link>
                        ) : (
                            <span key={name}>{name}</span>
                        );
                    })}
                </div>
                <dl className={styles.facts}>
                    <dt>Sample data</dt>
                    <dd>{pattern.data}</dd>
                    <dt>Usage and pitfalls</dt>
                    <dd>{pattern.usage}</dd>
                    <dt>Loading, empty and error states</dt>
                    <dd>{pattern.states}</dd>
                </dl>
            </section>
        </div>
    );
};

const Patterns = () => {
    const [query, setQuery] = useSearchParams();
    const pattern = patterns.find((p) => p.id === query.get("pattern")) ?? patterns[0];
    if (!pattern) return <p role="alert">No patterns available.</p>;
    return (
        <>
            <label className={styles.field}>
                <span>Pattern</span>
                <select
                    value={pattern.id}
                    onChange={(event) =>
                        setQuery((previous) => {
                            const next = new URLSearchParams(previous);
                            next.set("pattern", event.target.value);
                            return next;
                        })
                    }
                >
                    {patterns.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.title}
                        </option>
                    ))}
                </select>
            </label>
            {query.has("pattern") && query.get("pattern") !== pattern.id && (
                <p role="status">Unknown pattern. Showing the first example.</p>
            )}
            <Resource url={library + "catalog.json"} parse={decodeCatalog}>
                {(entries) => <Example key={pattern.id} pattern={pattern} entries={entries} />}
            </Resource>
        </>
    );
};
export default Patterns;
