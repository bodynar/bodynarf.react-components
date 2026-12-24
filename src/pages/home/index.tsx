import { FC, useId, useMemo, useState } from "react";
import { Link } from "react-router";

import { useClipboard } from "@bodynarf/react.components/hooks";

import TranslationPanel from "src/components/translation-panel";
import routeList, { groups, isRootMenuItem, MenuItem, RouteMenuItem } from "@app/pages/routing";

import { ignoreRepeatClick } from "../../shared/utils";
import styles from "./styles.module.scss";

const MAX_WHATS_NEW = 3;

const INSTALL_COMMAND = "npm install @bodynarf/react.components";

const compareVersionsDesc = (a: string, b: string): number => {
    const [aMaj, aMin] = a.split(".").map(Number);
    const [bMaj, bMin] = b.split(".").map(Number);
    if (bMaj !== aMaj) return bMaj - aMaj;
    return bMin - aMin;
};

/** A page of the registry with the caption of its group; empty for a page of the root */
type TaggedPage = RouteMenuItem & { groupCaption: string };

const pagesLabel = (count: number): string => `${count} ${count === 1 ? "page" : "pages"}`;

/** The install command in one bar with a button which copies it; the button confirms for three seconds */
const InstallBar: FC = () => {
    const { copy, copied } = useClipboard(3000);
    const className = `${styles["install__copy"]}${copied ? ` ${styles["install__copy--copied"]}` : ""}`;

    return (
        <div className={styles["install__bar"]}>
            <div className={styles["install__command"]}>
                <span className={styles["install__prompt"]} aria-hidden="true">
                    $
                </span>
                <code className={styles["install__text"]}>{INSTALL_COMMAND}</code>
            </div>
            <button type="button" className={className} onClick={() => copy(INSTALL_COMMAND)}>
                <i className={`bi bi-${copied ? "clipboard-check" : "clipboard"}`} aria-hidden="true" />
                <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </button>
        </div>
    );
};

type ChangeListProps = {
    /** Look of the label: the tinted one of the menu for additions, the outlined one for updates */
    kind: "new" | "updated";

    /** Caption of the list */
    caption: string;

    pages: ReadonlyArray<TaggedPage>;
};

/** Up to three pages of one kind, then a link to the changelog with the count of the rest */
const ChangeList: FC<ChangeListProps> = ({ kind, caption, pages }) => {
    const rest = pages.length - MAX_WHATS_NEW;
    const label = kind === "new" ? styles["label--new"] : styles["label--updated"];

    if (pages.length === 0) {
        return null;
    }

    return (
        <div className={styles.change}>
            <p className={styles["change__head"]}>
                <small className={`${styles.label} ${label}`} aria-hidden="true">
                    {kind === "new" ? "NEW" : "UPD"}
                </small>
                {caption}
            </p>
            <ul className={styles["change__list"]}>
                {pages.slice(0, MAX_WHATS_NEW).map(page => (
                    <li key={page.path}>
                        <Link to={page.path} className={styles["change__page"]} onClick={ignoreRepeatClick}>
                            {page.caption}
                        </Link>
                        {page.groupCaption ? (
                            <span className={styles["change__group"]}>
                                {` `}({page.groupCaption})
                            </span>
                        ) : null}
                    </li>
                ))}
                {rest > 0 && (
                    <li>
                        <Link to="/changelog" className={styles["change__more"]} onClick={ignoreRepeatClick}>
                            {`+${rest} more`}
                        </Link>
                    </li>
                )}
            </ul>
        </div>
    );
};

/** What the latest version added and updated; a dismiss hides the card until the next load of the page */
const WhatsNew: FC = () => {
    const titleId = useId();
    const [dismissed, setDismissed] = useState(false);

    const whatsNew = useMemo(() => {
        const allFlatItems = routeList.flatMap(item =>
            isRootMenuItem(item)
                ? item.children.map(child => ({ ...child, groupCaption: item.caption }))
                : [{ ...(item as RouteMenuItem), groupCaption: "" }]
        );

        const versions = Array.from(
            new Set(allFlatItems.flatMap(i => [i.createVersion, i.updateVersion].filter(Boolean) as string[]))
        ).sort(compareVersionsDesc);

        const latest = versions[0];
        if (!latest) {
            return null;
        }

        const added = allFlatItems
            .filter(i => i.createVersion === latest)
            .sort((a, b) => a.caption.localeCompare(b.caption));
        const updated = allFlatItems
            .filter(i => i.updateVersion === latest)
            .sort((a, b) => a.caption.localeCompare(b.caption));

        return { version: latest, added, updated };
    }, []);

    if (whatsNew == null || dismissed) {
        return null;
    }

    return (
        <section className={styles.whatsNew} aria-labelledby={titleId}>
            <div className={styles["whatsNew__head"]}>
                <h2 id={titleId} className={styles["whatsNew__title"]}>
                    {`What's new in v${whatsNew.version}`}
                </h2>
                <Link to="/changelog" className={styles["whatsNew__log"]} onClick={ignoreRepeatClick}>
                    Full changelog
                </Link>
                <button
                    type="button"
                    className={styles["whatsNew__dismiss"]}
                    title="Dismiss"
                    aria-label="Dismiss"
                    onClick={() => setDismissed(true)}
                >
                    <i className="bi bi-x-lg" aria-hidden="true" />
                </button>
            </div>
            <div className={styles["whatsNew__lists"]}>
                <ChangeList kind="new" caption="Added" pages={whatsNew.added} />
                <ChangeList kind="updated" caption="Updated" pages={whatsNew.updated} />
            </div>
        </section>
    );
};

/** A section of the menu as a card: its sign, its name, the count of its pages and what it holds */
const SectionCard: FC<{ group: MenuItem }> = ({ group }) => {
    const count = group.children.length;

    return (
        <li>
            <Link to={group.path} className={styles.card} onClick={ignoreRepeatClick}>
                <span className={styles["card__badge"]} aria-hidden="true">
                    <i className={`bi ${group.icon}`} aria-hidden="true" />
                </span>
                <i className={`bi bi-arrow-up-right ${styles["card__arrow"]}`} aria-hidden="true" />
                <span className={styles["card__caption"]}>
                    {group.caption}
                    <span className={styles["card__count"]}>{pagesLabel(count)}</span>
                </span>
                <span className={styles["card__description"]}>{group.description}</span>
            </Link>
        </li>
    );
};

/** Every section of the menu as a card */
const Sections: FC = () => {
    const titleId = useId();

    return (
        <section className={styles.sections} aria-labelledby={titleId}>
            <h2 id={titleId} className={styles.sectionTitle}>
                Browse by section
            </h2>
            <ul className={styles["sections__grid"]}>
                {groups.map(group => (
                    <SectionCard key={group.name} group={group} />
                ))}
            </ul>
        </section>
    );
};

/** What the rest of the site assumes of the library */
const LibraryNotes: FC = () => {
    const titleId = useId();

    return (
        <section className={styles.about} aria-labelledby={titleId}>
            <h2 id={titleId} className={styles.sectionTitle}>
                About the library
            </h2>
            <div className={styles.prose}>
                <p>
                    Currently, the library is based on Bulma versions
                    {` `}
                    <code className={styles.code}>&lt; 1.0.0</code>, although this is not explicitly listed in the
                    dependencies. Versions
                    {` `}
                    <code className={styles.code}>&gt; 1.0.0</code>
                    {` `}
                    can also be used, but you may encounter minor conflicts that can be easily fixed with simple style
                    overrides.
                </p>
                <p>
                    Each component imported from the library comes with a CSS class prefixed with
                    {` `}
                    <code className={styles.code}>bbr</code>
                    {` `}
                    (
                    <em>
                        for example
                        {` `}
                        <code className={styles.code}>.bbr-icon</code>
                    </em>).
                </p>
            </div>
        </section>
    );
};

/** The credit of the translation and the component which shows it */
const AboutDocumentation: FC = () => {
    const titleId = useId();

    return (
        <section className={styles.about} aria-labelledby={titleId}>
            <h2 id={titleId} className={styles.sectionTitle}>
                About this documentation
            </h2>
            <div className={styles.prose}>
                <p>
                    This documentation site was originally written in Russian and translated to English with the help
                    of <strong>ChatGPT</strong>. The panel below is a component that you can use in your own projects
                    to display a similar translation or AI-assistance credit notice.
                </p>
            </div>
            <div className={styles["about__panel"]}>
                <TranslationPanel />
            </div>
        </section>
    );
};

/** Default page */
const Home: FC = () => (
    <div className={styles.page}>
        <header className={styles.head}>
            <h1 className={styles.title}>React components styled with Bulma</h1>
            <p className={styles.lead}>
                <code className={styles.code}>@bodynarf/react.components</code>
                {` `}
                (also referred to as
                {` `}
                <code className={styles.code}>BBR.Components</code>) is a library of ready-to-use React components
                styled with the Bulma CSS framework.
            </p>
        </header>
        <section className={styles.install}>
            <InstallBar />
            <div className={styles["install__actions"]}>
                <Link
                    to="/installation"
                    className={`${styles["install__action"]} ${styles["install__action--primary"]}`}
                    onClick={ignoreRepeatClick}
                >
                    <span>Get started</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
                <Link
                    to="/components"
                    className={`${styles["install__action"]} ${styles["install__action--secondary"]}`}
                    onClick={ignoreRepeatClick}
                >
                    Components
                </Link>
            </div>
        </section>
        <WhatsNew />
        <Sections />
        <LibraryNotes />
        <AboutDocumentation />
    </div>
);

export default Home;
