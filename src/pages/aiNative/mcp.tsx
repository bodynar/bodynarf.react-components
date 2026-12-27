import { Suspense } from "react";
import CodeExample from "@app/sharedComponents/codeExample";
import { version } from "@app/sharedComponents/docPage/metadata";
import { External, FileText } from "./shared";
import { base } from "./resources";
import styles from "./styles.module.scss";

const Guide = ({ text }: { text: string }) => {
    const config = text.split("```json")[1]?.split("```")[0].trim();
    const tools = text
        .split("\n")
        .filter((line) => line.startsWith("| `"))
        .map((line) =>
            line
                .split("|")
                .slice(1, 4)
                .map((cell) => cell.trim().replaceAll("`", ""))
        );
    return (
        <>
            <section>
                <div className={styles.bar}>
                    <h2>1. Build the documentation</h2>
                    <External url={base + "mcp.md"}>Setup guide</External>
                </div>
                <p>
                    Use Node.js 24 in the documentation checkout. The build verifies the examples and generates the
                    local catalog.
                </p>
                <div className={styles.panel}>
                    <CodeExample language="bash" code={"npm ci\nnpx playwright install chromium\nnpm run build"} />
                </div>
            </section>
            <section>
                <h2>2. Connect your client</h2>
                <p>
                    Replace the example path with the absolute path to the script in your checkout. Your client
                    starts the read-only server over stdio. No credentials or network listener are required.
                </p>
                {config ? (
                    <div className={styles.panel}>
                        <CodeExample language="json" code={config} />
                    </div>
                ) : null}
            </section>
            <section>
                <h2>3. Call a tool</h2>
                <p>
                    Pass <code>version</code> as <code>{version}</code> with every call. Try these arguments with{" "}
                    <code>get_preview_url</code> to open a configured Button.
                </p>
                <div className={styles.panel}>
                    <CodeExample
                        language="json"
                        code={JSON.stringify(
                            {
                                version,
                                exportName: "Button",
                                scenario: "confirm",
                                values: { caption: "Publish", rounded: false }
                            },
                            null,
                            2
                        )}
                    />
                </div>
            </section>
            <section>
                <h2>Available tools</h2>
                <dl className={styles.facts}>
                    {tools.map(([name, args, description]) => (
                        <div key={name}>
                            <dt>
                                <code>{name}</code>
                            </dt>
                            <dd>
                                {description}
                                <small>Additional arguments · {args}</small>
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>
        </>
    );
};
const Mcp = () => (
    <FileText url={base + "mcp.md"}>
        {(text) => (
            <Suspense fallback={<p role="status">Preparing configuration…</p>}>
                <Guide text={text} />
            </Suspense>
        )}
    </FileText>
);
export default Mcp;
