import { useMemo, useState } from "react";
import { Link } from "react-router";
import { version } from "@app/sharedComponents/docPage/metadata";
import { validateEntry, type CatalogEntry, type Issue } from "../../shared/validate";
import { Glyph } from "./shared";
import styles from "./styles.module.scss";

const Messages = ({ issues }: { issues: Issue[] }) => (
    <ul>
        {issues.map(({ path, reason }) => (
            <li key={JSON.stringify([path, reason])}>
                <code>{path}</code> {reason}
            </li>
        ))}
    </ul>
);

const example = (name: string) =>
    name === "Button"
        ? { caption: "Save", rounded: true }
        : name === "Progress"
          ? { value: 35 }
          : name === "Text"
            ? { value: "Ada" }
            : {};

const Editor = ({ entry, entries }: { entry: CatalogEntry; entries: CatalogEntry[] }) => {
    const initial = useMemo(() => JSON.stringify(example(entry.name), null, 2), [entry.name]);
    const [source, setSource] = useState(initial);
    let result;
    try {
        const input: unknown = JSON.parse(source);
        result = validateEntry(entries, entry.name, input);
    } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        result = {
            valid: false,
            errors: [
                {
                    path: "JSON",
                    reason: "Enter valid JSON with double-quoted property names and no trailing commas."
                }
            ],
            unchecked: []
        };
    }
    return (
        <>
            <div className={styles.columns}>
                <div className={styles.panel}>
                    <div className={styles.toolbar}>
                        <label htmlFor="props-input">Properties · JSON</label>
                        <button type="button" className={styles.button} onClick={() => setSource(initial)}>
                            <Glyph name="arrow-counterclockwise" />
                            Reset
                        </button>
                    </div>
                    <textarea
                        spellCheck={false}
                        id="props-input"
                        maxLength={32768}
                        value={source}
                        onChange={(event) => setSource(event.target.value)}
                        aria-invalid={!result.valid}
                    />
                </div>
                <section className={styles.feedback} role="status" aria-atomic="true">
                    <h2>
                        <Glyph name={result.valid ? "check-circle" : "exclamation-triangle"} />{" "}
                        {result.valid ? "No errors found" : "Check your input"}
                    </h2>
                    {result.valid ? (
                        <p>The JSON passed the available checks for {entry.name}.</p>
                    ) : (
                        <Messages issues={result.errors} />
                    )}
                    {result.unchecked.length > 0 && (
                        <>
                            <strong>Requires manual review</strong>
                            <Messages issues={result.unchecked} />
                        </>
                    )}
                </section>
            </div>
            <section>
                <h2>Check the component API</h2>
                <p>
                    Use TypeScript to verify handlers, nested objects and types that cannot be checked in JSON.
                    Test the final interaction in your app.
                </p>
                <div className={styles.links}>
                    {entry.path ? (
                        <Link className={styles.link} to={entry.path + "?tab=api"}>
                            {entry.name} API
                        </Link>
                    ) : null}
                    <Link className={styles.link} to={"/ai-native/llms?file=" + entry.id}>
                        Markdown reference
                    </Link>
                </div>
            </section>
        </>
    );
};

const Validator = ({ entries }: { entries: CatalogEntry[] }) => {
    const [name, setName] = useState("Button");
    const components = useMemo(
        () => entries.filter((e) => e.kind === "component").sort((a, b) => a.name.localeCompare(b.name)),
        [entries]
    );
    if (!components.length) return <p role="alert">No components available.</p>;
    const current = components.find((e) => e.name === name) ?? components[0];
    return (
        <>
            <div className={styles.bar}>
                <label className={styles.field}>
                    <span>Component</span>
                    <select value={current.name} onChange={(event) => setName(event.target.value)}>
                        {components.map((e) => (
                            <option key={e.id} value={e.name}>
                                {e.name}
                            </option>
                        ))}
                    </select>
                </label>
                <span className={styles.badge}>v{version}</span>
            </div>
            <Editor key={current.id} entry={current} entries={entries} />
        </>
    );
};
export default Validator;
