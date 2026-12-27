import { Link } from "react-router";
import PageHead from "@app/sharedComponents/pageHead";
import { version } from "@app/sharedComponents/docPage/metadata";
import { pages, type AiRoute } from "./pages";
import { absolute, base, library, decodeCatalog } from "./resources";
import { Copy, External, Glyph, Resource } from "./shared";
import Validator from "./validator";
import Patterns from "./patterns";
import Mcp from "./mcp";
import Docs from "./docs";
import styles from "./styles.module.scss";

const Overview = () => {
    const index = absolute(base + "llms.txt");
    return (
        <>
            <section className={styles.start}>
                <div className={styles.bar}>
                    <h2>Start with the documentation index</h2>
                    <span className={styles.badge}>v{version}</span>
                </div>
                <p>Give your agent this URL to find exact imports, component props and hook signatures.</p>
                <div className={styles.address}>
                    <code>{index}</code>
                    <Copy label="Copy URL" text={index} />
                </div>
            </section>
            <nav className={styles.cards} aria-label="AI Native tools">
                {pages.slice(1).map((item) => (
                    <Link className={styles.card} key={item.path} to={item.path}>
                        <span className={styles.icon}>
                            <Glyph name={item.icon} />
                        </span>
                        <span>
                            <strong>{item.caption}</strong>
                            <span>{item.description}</span>
                        </span>
                        <Glyph name="arrow-right" />
                    </Link>
                ))}
            </nav>
            <section>
                <h2>Reference files</h2>
                <div className={styles.links}>
                    <External url={library + "catalog.json"}>API catalog</External>
                    <External url={library + "examples/index.json"}>TSX examples</External>
                    <External url={library + "tokens.json"}>Design tokens</External>
                    <External url={library + "migration.md"}>Migration guide</External>
                </div>
            </section>
        </>
    );
};

const AiPage = ({ page }: { page: AiRoute }) => {
    const overview = page.path === "/ai-native/overview";
    return (
        <div className={styles.page}>
            <PageHead title={overview ? "AI Native" : page.caption} lead={page.description} />
            <div className={styles.stack}>
                {overview ? (
                    <Overview />
                ) : page.path === "/ai-native/patterns" ? (
                    <Patterns />
                ) : page.path === "/ai-native/mcp" ? (
                    <Mcp />
                ) : (
                    <Resource url={library + "catalog.json"} parse={decodeCatalog}>
                        {(entries) =>
                            page.path === "/ai-native/llms" ? (
                                <Docs entries={entries} />
                            ) : (
                                <Validator entries={entries} />
                            )
                        }
                    </Resource>
                )}
            </div>
        </div>
    );
};
export default AiPage;
