import { useSearchParams } from "react-router";
import { version } from "@app/sharedComponents/docPage/metadata";
import type { CatalogEntry } from "../../shared/validate";
import { absolute, base, referencePath } from "./resources";
import { Copy, External, FileText } from "./shared";
import styles from "./styles.module.scss";

const Docs = ({ entries }: { entries: CatalogEntry[] }) => {
    const [query, setQuery] = useSearchParams();
    const id = query.get("file");
    const entry = entries.find((e) => e.id === id);
    const file = entry?.id ?? (id === "llms-full.txt" ? id : "llms.txt");
    const url = entry ? referencePath(entry) : base + file;
    const label = url.split("/").pop();
    return (
        <>
            <div className={styles.bar}>
                <label className={styles.field}>
                    <span>Reference</span>
                    <select
                        value={file}
                        onChange={(event) => {
                            const fileId = event.currentTarget.value;
                            setQuery((previous) => {
                                const next = new URLSearchParams(previous);
                                next.set("file", fileId);
                                return next;
                            });
                        }}
                    >
                        <option value="llms.txt">llms.txt — Index</option>
                        <option value="llms-full.txt">llms-full.txt — Full reference</option>
                        {["component", "hook", "stylesheet"].map((kind) => (
                            <optgroup
                                key={kind}
                                label={
                                    kind === "hook" ? "Hooks" : kind === "component" ? "Components" : "Styles"
                                }
                            >
                                {entries
                                    .filter((e) => e.kind === kind)
                                    .sort((a, b) => a.name.localeCompare(b.name))
                                    .map((e) => (
                                        <option key={e.id} value={e.id}>
                                            {e.name}
                                        </option>
                                    ))}
                            </optgroup>
                        ))}
                    </select>
                </label>
                <span className={styles.badge}>v{version}</span>
            </div>
            {id && id !== file ? <p role="status">Unknown reference. Showing the index.</p> : null}
            <section className={styles.panel} aria-label="Document viewer">
                <FileText key={url} url={url}>
                    {(text) => (
                        <>
                            <div className={styles.toolbar}>
                                <External url={url}>{label}</External>
                                <div className={styles.actions}>
                                    <Copy label="Copy URL" text={absolute(url)} />
                                    <Copy label="Copy text" text={text} />
                                </div>
                            </div>
                            <pre tabIndex={0} aria-label="Reference text" className={styles.reader}>
                                {text}
                            </pre>
                        </>
                    )}
                </FileText>
            </section>
        </>
    );
};
export default Docs;
