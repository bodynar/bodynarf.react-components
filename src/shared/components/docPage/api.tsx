import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import type { Entry, Part } from "./metadata";
import styles from "./workbench.module.scss";

const Api = ({ entry }: { entry: Entry }) => {
    const [query, setQuery] = useState("");
    const [required, setRequired] = useState(false);
    const [deprecated, setDeprecated] = useState(false);
    if (entry.classes)
        return (
            <section>
                <h2>Animation classes</h2>
                <pre>{'import "' + entry.importPath + '";'}</pre>
                <ul>
                    {entry.classes.map((name) => (
                        <li key={name}>
                            <code>{name}</code>
                        </li>
                    ))}
                </ul>
            </section>
        );

    const term = query.trim().toLowerCase();
    const section = (part: Part, name: string): ReactNode => {
        const rows = part.properties.filter(
            (p) =>
                (!required || p.required) &&
                (!deprecated || p.deprecated) &&
                (p.name + " " + (p.description ?? "")).toLowerCase().includes(term)
        );
        rows.sort((a, b) => a.source.localeCompare(b.source));
        return (
            <section key={name}>
                <h2>{name}</h2>
                {rows.length ? (
                    <table>
                        <thead>
                            <tr>
                                {["Property", "Type", "Default", "Description"].map((label) => (
                                    <th key={label} scope="col">
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((p) => (
                                <tr key={p.name}>
                                    <th scope="row">
                                        <code>{p.name}</code>
                                        <small>
                                            {p.source === "BaseElementProps" ? (
                                                <Link to="/props/base">{p.source}</Link>
                                            ) : (
                                                p.source
                                            )}
                                        </small>
                                        {name === entry.name && entry.anchors?.[p.name] ? (
                                            <Link
                                                to={entry.path + "#" + encodeURIComponent(entry.anchors[p.name])}
                                            >
                                                Example
                                            </Link>
                                        ) : null}
                                        {p.required ? <strong>Required</strong> : null}
                                        {p.deprecated ? <strong>Deprecated</strong> : null}
                                    </th>
                                    <td>
                                        <code>{p.event ?? p.type}</code>
                                        {p.fields?.length || p.values?.length || p.variants?.length ? (
                                            <details>
                                                <summary>Details</summary>
                                                {[...new Set(p.values)].map((v) => (
                                                    <div key={typeof v + "-" + v}>{v}</div>
                                                ))}
                                                {[...new Set(p.fields)].map((field) => (
                                                    <div key={field}>{field}</div>
                                                ))}
                                                {p.variants?.map((variant, i) => (
                                                    <div key={"option-" + String(i + 1)}>
                                                        Option {i + 1}{" "}
                                                        {variant && variant.type !== "undefined"
                                                            ? (variant.required ? "requires " : "allows ") +
                                                              variant.type
                                                            : "excludes this property"}
                                                    </div>
                                                ))}
                                            </details>
                                        ) : null}
                                    </td>
                                    <td>
                                        <code>{p.default ?? "—"}</code>
                                    </td>
                                    <td>
                                        {p.description || "No description in the package."}
                                        {p.deprecated ? <p>{p.deprecated}</p> : null}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p>{part.properties.length ? "No matching properties." : "See the parts below."}</p>
                )}
                {Object.entries(part.parts ?? {}).map(([key, child]) => section(child, name + "." + key))}
            </section>
        );
    };

    return (
        <div className={styles.api}>
            <pre>{"import { " + entry.name + ' } from "' + entry.importPath + '";'}</pre>
            <div className={styles.filters}>
                <input
                    type="search"
                    aria-label="Search properties"
                    placeholder="Search properties…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <label>
                    <input
                        type="checkbox"
                        checked={required}
                        onChange={(event) => setRequired(event.target.checked)}
                    />{" "}
                    Required
                </label>
                <label>
                    <input
                        type="checkbox"
                        checked={deprecated}
                        onChange={(event) => setDeprecated(event.target.checked)}
                    />{" "}
                    Deprecated
                </label>
            </div>
            {section(entry, entry.name)}
        </div>
    );
};

export default Api;
