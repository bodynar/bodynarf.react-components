import { FC, ReactNode, useCallback, useId, useMemo, useState } from "react";
import { Link } from "react-router";

import { ElementColor, Tag } from "@bodynarf/react.components";
import Icon from "@bodynarf/react.components/components/icon";
import changelogRaw from "@bodynarf/react.components/changelog.md?raw";

import routeList, { isRootMenuItem, RouteMenuItem } from "@app/pages/routing";
import PageHead from "@app/sharedComponents/pageHead";
import { ignoreHeldEnter } from "../../shared/utils";

import styles from "./styles.module.scss";

/** Library changelog on GitHub */
const CHANGELOG_URL = "https://github.com/bodynar/bodynarf.react-components/blob/aaa0ed6/changelog.md";

/** The lead of the page: what the lists are and how they are ordered */
const INTRO_LEAD = "All additions and updates to the documentation, grouped by library version. "
    + "Items in each list are ordered by menu group (Components, Controls, …), alphabetically inside a group.";

interface VersionEntry {
    version: string;
    added: RouteMenuItem[];
    updated: RouteMenuItem[];
    groupLabel: (item: RouteMenuItem) => string;
}

/** Single changelog bullet with its nested sub-points */
interface ChangelogItemModel {
    line: string;
    subs: string[];
}

/** Single `### section` block of the library changelog */
interface ChangelogSection {
    caption: string;
    items: ChangelogItemModel[];
}

/** Single `## vX.Y.Z` block of the library changelog */
interface ChangelogVersion {
    version: string;
    anchor: string;
    sections: ChangelogSection[];
}

/** Compare version strings like "1.15" > "1.6" numerically */
const compareVersionsDesc = (a: string, b: string): number => {
    const [aMaj, aMin] = a.split(".").map(Number);
    const [bMaj, bMin] = b.split(".").map(Number);
    if (bMaj !== aMaj) return bMaj - aMaj;
    return bMin - aMin;
};

/** Parse the library changelog.md (shipped inside the npm package) into version blocks */
const parseChangelog = (raw: string): ChangelogVersion[] => {
    const result: ChangelogVersion[] = [];
    let currentVersion: ChangelogVersion | undefined;
    let currentSection: ChangelogSection | undefined;

    for (const line of raw.split(/\r?\n/)) {
        const versionMatch = line.match(/^## v(\d+(?:\.\d+)+)(?: \(\d{4}-\d{2}-\d{2}\))?$/);
        if (versionMatch !== null) {
            const anchor = line.slice(3).replace(/[.()]/g, "").replace(" ", "-");
            currentVersion = { version: versionMatch[1], anchor, sections: [] };
            result.push(currentVersion);
            currentSection = undefined;
            continue;
        }

        const sectionMatch = line.match(/^### (.+)$/);
        if (sectionMatch !== null && currentVersion !== undefined) {
            currentSection = { caption: sectionMatch[1].trim(), items: [] };
            currentVersion.sections.push(currentSection);
            continue;
        }

        const itemMatch = line.match(/^- (.+)$/);
        if (itemMatch !== null && currentVersion !== undefined) {
            // bullets may appear directly under the version header, without a `### section`
            if (currentSection === undefined) {
                currentSection = { caption: "Changes", items: [] };
                currentVersion.sections.push(currentSection);
            }
            currentSection.items.push({ line: itemMatch[1].trim(), subs: [] });
            continue;
        }

        const subMatch = line.match(/^ +- (.+)$/);
        if (subMatch !== null && currentSection !== undefined && currentSection.items.length > 0) {
            const lastItem = currentSection.items[currentSection.items.length - 1];
            lastItem.subs.push(subMatch[1].trim());
        }
    }

    return result;
};

const changelogVersions = parseChangelog(changelogRaw);

/**
 * All library changelog blocks related to a major.minor demo version
 * (e.g. "1.15" → v1.15.1 + v1.15.0), newest first
 */
const sectionsForVersion = (demoVersion: string): ChangelogVersion[] =>
    changelogVersions.filter(x => x.version === demoVersion || x.version.startsWith(`${demoVersion}.`));

/** A code chip: it wraps after its first dot, where a name reads best, and not inside a word */
const Chip: FC<{ children: string }> = ({ children }) => {
    const dot = children.indexOf(".");

    if (dot === -1) {
        return <code>{children}</code>;
    }

    return (
        <code>
            {children.slice(0, dot + 1)}
            <wbr />
            {children.slice(dot + 1)}
        </code>
    );
};

/** Render inline markdown (bold / italic / code) of a changelog bullet */
const renderInlineMarkdown = (text: string): ReactNode => {
    const match = text.match(/^([\s\S]*?)(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)([\s\S]*)$/);

    if (match === null) {
        return text;
    }

    const [, before = "", token = "", rest = ""] = match;

    let rendered: ReactNode = token;
    if (token.startsWith("**")) {
        rendered = <strong>{token.slice(2, -2)}</strong>;
    } else if (token.startsWith("`")) {
        rendered = <Chip>{token.slice(1, -1)}</Chip>;
    } else {
        rendered = <em>{token.slice(1, -1)}</em>;
    }

    return (
        <>
            {before}
            {rendered}
            {renderInlineMarkdown(rest)}
        </>
    );
};

/** Split a changelog bullet line into bold name / marker / description parts (undefined when there is no em dash) */
const parseChangelogLine = (line: string): { name: string; middle: string; description: string } | undefined => {
    const nameMatch = line.match(/^\*\*([^*]+)\*\*/);
    const dashIndex = line.indexOf("—");

    if (dashIndex === -1 || nameMatch === null || nameMatch[0].length > dashIndex) {
        return undefined;
    }

    return {
        name: nameMatch[1],
        middle: line.slice(nameMatch[0].length, dashIndex).trim(),
        description: line.slice(dashIndex + 1).trim(),
    };
};

/** Single changelog bullet: `**Name** <any marker> — description`, optionally with nested sub-points */
const ChangelogItem: FC<{ item: ChangelogItemModel }> = ({ item }) => {
    const { line, subs } = item;
    const parsed = parseChangelogLine(line);

    return (
        <li className={styles.item}>
            {parsed === undefined
                ? renderInlineMarkdown(line)
                : (
                    <>
                        <strong>{parsed.name}</strong>
                        {parsed.middle !== "" && <> {renderInlineMarkdown(parsed.middle)}</>}
                        {" — "}
                        {renderInlineMarkdown(parsed.description)}
                    </>
                )}
            {subs.length > 0 && (
                <ul className={styles["item__subs"]}>
                    {subs.map(sub => <li key={sub}>{renderInlineMarkdown(sub)}</li>)}
                </ul>
            )}
        </li>
    );
};

/** Normalize a component name into a matching key: "Tag Group" / "TagGroup" → "taggroup" */
const normalizeKey = (value: string): string =>
    value.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Aggregate changelog bullets apply to many demo pages at once and cannot be matched by name —
 * map their normalized bullet name to the affected page keys and a short summary
 */
const aggregateBullets: Record<string, { pages: string[]; summary: string }> = {
    inputprimitives: {
        pages: ["text", "password", "multiline", "number", "autocomplete", "dateinput", "timepicker"],
        summary: "gained `addonLeft` / `addonRight` addons (text / icon / button)",
    },
    colorsunification: {
        pages: [
            "alert", "badge", "circularmeter", "emptystate", "notification", "otpinput",
            "progress", "segmentedcontrol", "spinner", "stat", "stepper", "taggroup",
            "timeline", "toast",
        ],
        summary: "`color` is deprecated — use `style` instead (removal in v1.18)",
    },
    borderbeam: {
        pages: ["animations"],
        summary: "added `.bbr-border-beam--*` CSS classes — animated border ring, 6 colors and 4 gradient presets",
    },
};

/** Bold name of a changelog bullet, empty string when the line does not start with one */
const bulletName = (line: string): string => {
    const nameMatch = line.match(/^\*\*([^*]+)\*\*/);
    return nameMatch !== null ? nameMatch[1] : "";
};

/** Changelog specifics for a demo page: descriptions of the version bullets mentioning it */
const specificsForItem = (demoVersion: string, caption: string): string[] => {
    const pageKey = normalizeKey(caption);
    const result: string[] = [];

    const push = (text: string): void => {
        if (text !== "" && !result.includes(text)) {
            result.push(text);
        }
    };

    for (const block of sectionsForVersion(demoVersion)) {
        for (const section of block.sections) {
            if (section.caption === "BREAKING CHANGES") continue;
            for (const item of section.items) {
                const name = bulletName(item.line);

                if (name === "") {
                    continue;
                }

                const nameParts = name.split("/").map(normalizeKey);
                const aggregate = aggregateBullets[normalizeKey(name)];

                if (nameParts.includes(pageKey)) {
                    const parsed = parseChangelogLine(item.line);
                    push(parsed !== undefined ? parsed.description : item.subs.join(" "));
                } else if (aggregate !== undefined && aggregate.pages.includes(pageKey)) {
                    push(aggregate.summary);
                }
            }
        }
    }

    return result;
};

/** The changes of a version as a short count: "13 added, 26 updated, 4 removed" */
const countOf = (added: number, updated: number, removed: number): string =>
    [
        added > 0 ? `${added} added` : "",
        updated > 0 ? `${updated} updated` : "",
        removed > 0 ? `${removed} removed` : "",
    ]
        .filter(part => part !== "")
        .join(", ");

/** A page of one list of a version: the name of its group, the link to the page and the lines about it */
const PageRow: FC<{ item: RouteMenuItem; group: string; specifics: string[] }> = ({ item, group, specifics }) => (
    <li className={styles.row}>
        <span className={styles["row__group"]}>{group}</span>
        <div className={styles["row__body"]}>
            <Link to={item.path} className={styles["row__link"]}>
                {item.caption}
            </Link>
            {specifics.map(specific => (
                <p key={specific} className={styles["row__specific"]}>
                    {renderInlineMarkdown(specific)}
                </p>
            ))}
        </div>
    </li>
);

/** What a version removed, as the library changelog describes it */
const RemovedList: FC<{ items: ChangelogItemModel[] }> = ({ items }) => (
    <div className={styles.group}>
        <h3 className={styles["group__title"]}>
            Removed
        </h3>
        <ul className={`${styles.list} ${styles["list--removed"]}`}>
            {items.map(item => <ChangelogItem key={item.line} item={item} />)}
        </ul>
    </div>
);

/** The pages a version updated, with the lines of the library changelog about each */
const UpdatedList: FC<{ entry: VersionEntry }> = ({ entry }) => (
    <div className={styles.group}>
        <h3 className={styles["group__title"]}>
            <Tag
                content="UPD"
                style={ElementColor.Info}
            />
            Updated
        </h3>
        <ul className={`${styles.list} ${styles["list--updated"]}`}>
            {entry.updated.map(item => (
                <PageRow
                    key={item.path}
                    item={item}
                    group={entry.groupLabel(item)}
                    specifics={specificsForItem(entry.version, item.caption)}
                />
            ))}
        </ul>
    </div>
);

/** The pages a version added */
const AddedList: FC<{ entry: VersionEntry }> = ({ entry }) => (
    <div className={styles.group}>
        <h3 className={styles["group__title"]}>
            <Tag
                content="ADD"
                style={ElementColor.Danger}
            />
            Added
        </h3>
        <ul className={`${styles.list} ${styles["list--added"]}`}>
            {entry.added.map(item => (
                <PageRow
                    key={item.path}
                    item={item}
                    group={entry.groupLabel(item)}
                    specifics={[]}
                />
            ))}
        </ul>
    </div>
);

interface VersionCardProps {
    entry: VersionEntry;
    index: number;
    isOpen: boolean;
    onToggle: (index: number) => void;
}

/** One version of the library: the button of its title opens and closes its lists, the link to GitHub is beside it */
const VersionCard: FC<VersionCardProps> = ({ entry, index, isOpen, onToggle }) => {
    const titleId = useId();
    const panelId = useId();

    const official = sectionsForVersion(entry.version);
    const breaking = official.flatMap(block =>
        block.sections.filter(section => section.caption === "BREAKING CHANGES").flatMap(section => section.items)
    );
    const removed = official.flatMap(block =>
        block.sections
            .filter(section => section.caption === "Removed")
            .flatMap(section => section.items)
    );
    const { added, updated } = entry;
    const count = countOf(added.length, updated.length, removed.length);
    const hasLists = breaking.length > 0 || removed.length > 0 || added.length > 0 || updated.length > 0;
    const showPanel = isOpen && hasLists;

    return (
        <article className={`${styles.card}${isOpen ? ` ${styles["card--open"]}` : ""}`}>
            <div className={styles["card__bar"]}>
                <h2 className={styles["card__heading"]}>
                    <button
                        type="button"
                        className={styles["card__head"]}
                        aria-expanded={isOpen}
                        aria-controls={showPanel ? panelId : undefined}
                        onClick={() => onToggle(index)}
                        onKeyDown={ignoreHeldEnter}
                    >
                        <span className={styles["card__chevron"]} aria-hidden="true">
                            <Icon name="chevron-right" />
                        </span>
                        <span id={titleId} className={styles["card__version"]}>
                            v{entry.version}
                        </span>
                        {/* The flex row drops whitespace: a real space keeps the name of the button readable */}
                        {" "}
                        {count !== "" && (
                            <span className={styles["card__count"]}>
                                {count}
                            </span>
                        )}
                    </button>
                </h2>
                {official.length > 0 && (
                    <a
                        className={styles["card__link"]}
                        href={`${CHANGELOG_URL}#${official[0].anchor}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Open this version in the library changelog on GitHub"
                        aria-label={`v${entry.version} in the library changelog`}
                    >
                        <Icon name="box-arrow-up-right" />
                    </a>
                )}
            </div>
            {showPanel ? (
                <div id={panelId} role="region" aria-labelledby={titleId} className={styles["card__panel"]}>
                    {breaking.length > 0 ? (
                        <details className={styles.group}>
                            <summary className={styles.breaking}>
                                Breaking changes ({breaking.length})
                            </summary>
                            <ul className={`${styles.list} ${styles["list--removed"]}`}>
                                {breaking.map(item => <ChangelogItem key={item.line} item={item} />)}
                            </ul>
                        </details>
                    ) : null}
                    {removed.length > 0 ? <RemovedList items={removed} /> : null}
                    {updated.length > 0 ? <UpdatedList entry={entry} /> : null}
                    {added.length > 0 ? <AddedList entry={entry} /> : null}
                </div>
            ) : null}
        </article>
    );
};

/** Changelog — all added / updated items grouped by version */
const Changelog: FC = () => {
    const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set([0]));

    const toggleEntry = useCallback((index: number) => {
        setOpenIndices(prev => {
            const next = new Set(prev);
            if (next.has(index)) {
                next.delete(index);
            } else {
                next.add(index);
            }
            return next;
        });
    }, []);

    const entries = useMemo((): VersionEntry[] => {
        const allFlatItems = routeList.flatMap(item =>
            isRootMenuItem(item)
                ? item.children.map(child => ({ ...child, groupCaption: item.caption }))
                : [{ ...(item as RouteMenuItem), groupCaption: "" }]
        );

        const groupLabelMap = new Map<string, string>(
            allFlatItems.map(item => [item.path, item.groupCaption])
        );

        const map = new Map<string, { added: RouteMenuItem[]; updated: RouteMenuItem[] }>();

        const ensure = (v: string) => {
            if (!map.has(v)) {
                map.set(v, { added: [], updated: [] });
            }
            return map.get(v)!;
        };

        for (const item of allFlatItems) {
            if (item.createVersion) {
                ensure(item.createVersion).added.push(item);
            }
            for (const version of item.previousUpdates ?? []) {
                ensure(version).updated.push(item);
            }
            if (item.updateVersion) {
                ensure(item.updateVersion).updated.push(item);
            }
        }

        return Array.from(map.entries())
            .sort(([a], [b]) => compareVersionsDesc(a, b))
            .map(([version, data]) => ({
                version,
                ...data,
                groupLabel: (item: RouteMenuItem) => groupLabelMap.get(item.path) ?? "",
            }));
    }, []);

    return (
        <>
            <div className={styles.intro}>
                <PageHead
                    title="Changelog"
                    lead={INTRO_LEAD}
                />
                <p className={styles["intro__source"]}>
                    {"Descriptions are taken from the "}
                    <a
                        href={CHANGELOG_URL}
                        target="_blank"
                        rel="noreferrer"
                        className={styles["intro__link"]}
                    >
                        library changelog
                    </a>
                    {" shipped inside the npm package."}
                </p>
            </div>
            <div className={styles.versions}>
                {entries.map((entry, index) => (
                    <VersionCard
                        key={entry.version}
                        entry={entry}
                        index={index}
                        isOpen={openIndices.has(index)}
                        onToggle={toggleEntry}
                    />
                ))}
            </div>
        </>
    );
};

export default Changelog;
