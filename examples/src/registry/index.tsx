import { type FC, useLayoutEffect, useRef, useState } from "react";

import type { ComplexTableItemProps, TableHeading } from "@bodynarf/react.components";
import { ElementColor } from "@bodynarf/react.components/types";
import ComplexTable from "@bodynarf/react.components/components/complexTable";
import DataList from "@bodynarf/react.components/components/dataList";
import Dropdown from "@bodynarf/react.components/components/dropdown";
import Search from "@bodynarf/react.components/components/search";
import Stat from "@bodynarf/react.components/components/stat";
import Tag from "@bodynarf/react.components/components/tag";

import { type Course, formats, initialQuery, type Query, sizes, statuses } from "./catalog";
import { useRegistry } from "./useRegistry";
import "./neutral.css";
import "./style.scss";

const options = (values: readonly string[], label: string) =>
    ["", ...values].map((value) => ({ id: value || "all", value, displayValue: value || label }));
const statusOptions = options(statuses, "All statuses");
const formatOptions = options(formats, "All formats");
const emptyCatalog = "No courses in the catalog";
const noMatches = "No matching courses";
const headings: TableHeading[] = [
    { caption: "Course", name: "title", sortable: true },
    { caption: "Format", sortable: false },
    { caption: "Status", sortable: false }
];
const colors = { Published: ElementColor.Success, Draft: ElementColor.Warning, Archived: ElementColor.Default };

const CourseRow: FC<ComplexTableItemProps<Course>> = ({ item, selectionCell, selected, onRowClick }) => (
    <tr className={selected ? "is-selected" : undefined}>
        {selectionCell}
        <td>
            <button type="button" className="course-link" data-course={item.id} onClick={() => onRowClick?.(item.id)}>
                {item.title}
            </button>
            <small>{item.instructor}</small>
        </td>
        <td>{item.format}</td>
        <td>
            <Tag content={item.status} style={colors[item.status]} />
        </td>
    </tr>
);

function Simulation({ model }: { model: ReturnType<typeof useRegistry> }) {
    const { query, request, held, deliver } = model;
    const responseButton = useRef<HTMLButtonElement>(null);
    return (
        <details className="registry-simulation">
            <summary>Simulate responses</summary>
            <div className="registry-actions">
                <button type="button" ref={responseButton} onClick={() => (held ? deliver(false) : request({}, "hold"))}>
                    {held ? "Deliver held" : "Hold response"}
                </button>
                <button
                    type="button"
                    disabled={!held}
                    onClick={() => {
                        responseButton.current?.focus();
                        deliver(true);
                    }}
                >
                    Reject held
                </button>
                <button type="button" onClick={() => request({}, "failure")}>
                    Fail request
                </button>
                <button
                    type="button"
                    disabled={!model.accepted.result.rows.length || model.loading || !!model.error}
                    onClick={() => request({}, "bad-id")}
                >
                    Invalid ID
                </button>
                <button type="button" onClick={() => request({}, "no-summary")}>
                    Omit summary
                </button>
                <button type="button" onClick={() => request({ empty: !query.empty, page: 1 })}>
                    {query.empty ? "Restore source" : "Empty source"}
                </button>
            </div>
        </details>
    );
}

export default function Registry() {
    const model = useRegistry();
    const { query, accepted, loading, error, request, selected, setSelected, compact, setCompact } = model;
    const [theme, setTheme] = useState("Original");
    const [card, setCard] = useState<Course>();
    const heading = useRef<HTMLHeadingElement>(null);
    const detail = useRef<HTMLHeadingElement>(null);
    const table = useRef<HTMLTableElement>(null);
    const returnId = useRef<string | undefined>(undefined);
    const { rows, summary, total, page } = accepted.result;
    const locked = loading || !!error;
    const scroll = useRef<HTMLDivElement>(null);
    const resultsHeading = useRef<HTMLHeadingElement>(null);
    const interrupted = useRef<HTMLElement | null>(null);
    const retry = useRef<HTMLButtonElement>(null);
    const rememberResults = () => {
        interrupted.current = resultsHeading.current;
    };
    const pages = Math.ceil(total / accepted.query.size);
    const filtered = !accepted.query.empty && Boolean(accepted.query.search.trim() || accepted.query.status || accepted.query.format);
    const countLabel = total + (total === 1 ? " course" : " courses");
    const resultText = total ? `${countLabel}, page ${page} of ${pages}` : filtered ? noMatches : emptyCatalog;
    const filter = (fields: Partial<Query>) => request({ ...fields, page: 1 });
    const reset = () => filter({ search: "", status: "", format: "" });

    useLayoutEffect(() => {
        const focus = document.activeElement;
        // Capture the active control before inert moves focus outside the table.
        if (locked && focus instanceof HTMLElement && scroll.current?.contains(focus)) {
            interrupted.current = focus;
        }
        scroll.current?.toggleAttribute("inert", locked);
        if (card) {
            detail.current?.focus();
        } else if (error) {
            returnId.current = undefined;
            // A failed simulation can disable its trigger. Leave other controls alone.
            if (focus === document.body || focus?.matches(":disabled")) retry.current?.focus();
        } else if (returnId.current && !locked) {
            const target = Array.from(table.current?.querySelectorAll<HTMLButtonElement>("[data-course]") ?? []).find(
                (button) => button.dataset.course === returnId.current
            );
            (target ?? heading.current)?.focus();
            returnId.current = undefined;
        } else if (!locked && interrupted.current && focus === document.body) {
            // A disabled or detached paging button cannot take focus again.
            interrupted.current.focus();
            if (document.activeElement === document.body) resultsHeading.current?.focus();
        }
        if (!locked) interrupted.current = null;
    }, [card, locked, error, accepted.key]);

    const back = (refresh: boolean) => {
        if (!card) return;
        returnId.current = card.id;
        if (refresh) request({ unavailable: card.id });
        setCard(undefined);
    };

    return (
        <section
            className="course-registry"
            data-bbr-theme={theme === "Original" ? undefined : theme.toLowerCase()}
            aria-label="Course registry"
        >
            <div className="registry-head">
                <div>
                    <p className="registry-overline">Learning library</p>
                    <h1 tabIndex={-1} ref={heading}>
                        Course registry
                    </h1>
                </div>
                <div className="registry-actions">
                    <div className="registry-toggle" role="group" aria-label="Theme">
                        {["Original", "Light", "Dark"].map((name) => (
                            <button type="button" key={name} aria-pressed={theme === name} onClick={() => setTheme(name)}>
                                {name}
                            </button>
                        ))}
                    </div>
                    <button type="button" aria-pressed={compact} onClick={() => setCompact(!compact)}>
                        Compact
                    </button>
                </div>
            </div>

            {card && (
                <article className="course-detail">
                    <button type="button" onClick={() => back(false)}>
                        Back to courses
                    </button>
                    <h2 tabIndex={-1} ref={detail}>
                        {card.title}
                    </h2>
                    <DataList>
                        <DataList.Item>
                            <DataList.Label>Instructor</DataList.Label>
                            <DataList.Value>{card.instructor}</DataList.Value>
                        </DataList.Item>
                        <DataList.Item>
                            <DataList.Label>Format</DataList.Label>
                            <DataList.Value>{card.format}</DataList.Value>
                        </DataList.Item>
                        <DataList.Item>
                            <DataList.Label>Status</DataList.Label>
                            <DataList.Value>{card.status}</DataList.Value>
                        </DataList.Item>
                    </DataList>
                    <p>Simulate a refreshed list in which this course is no longer available.</p>
                    <button type="button" onClick={() => back(true)}>
                        Return without this course
                    </button>
                </article>
            )}

            <div hidden={!!card}>
                <div className="registry-actions registry-source">
                    <div className="registry-toggle" role="group" aria-label="Source">
                        <button type="button" aria-pressed={!query.delayed} onClick={() => request({ delayed: false, empty: false })}>
                            Local
                        </button>
                        <button type="button" aria-pressed={query.delayed} onClick={() => request({ delayed: true })}>
                            Delayed
                        </button>
                    </div>
                    {query.delayed && <Simulation model={model} />}
                </div>
                <div className="registry-scope">
                    <h2>Overview</h2>
                    <div className="registry-toggle" role="group" aria-label="Summary scope">
                        {(["All", "Filtered"] as const).map((scope) => (
                            <button key={scope} type="button" aria-pressed={query.scope === scope} onClick={() => request({ scope })}>
                                {scope}
                            </button>
                        ))}
                    </div>
                </div>
                {summary ? (
                    <div className="registry-metrics">
                        <Stat wrapper="none" label="Total courses" value={summary.total} />
                        {statuses.map((status, index) => (
                            <Stat key={status} wrapper="none" label={status} value={summary.counts[index]} />
                        ))}
                    </div>
                ) : (
                    <p>Summary unavailable</p>
                )}

                <div className="registry-filters">
                    <div className="registry-search">
                        <label htmlFor="course-search">Course or instructor</label>
                        <Search
                            id="course-search"
                            caption="Course or instructor"
                            searchType="byTyping"
                            value={query.search}
                            showIcon
                            clearable
                            onSearch={(search) => filter({ search })}
                        />
                    </div>
                    <Dropdown
                        items={statusOptions}
                        label={{ caption: "Status" }}
                        value={statusOptions.find((entry) => entry.value === query.status)}
                        onSelect={(item) => filter({ status: item?.value ?? "" })}
                    />
                    <Dropdown
                        items={formatOptions}
                        label={{ caption: "Format" }}
                        value={formatOptions.find((entry) => entry.value === query.format)}
                        onSelect={(item) => filter({ format: item?.value ?? "" })}
                    />
                    <button type="button" className="reset-filters" onClick={reset}>
                        Reset filters
                    </button>
                </div>
                <div className="registry-scope">
                    <h2 ref={resultsHeading} tabIndex={-1}>
                        {countLabel}
                    </h2>
                    {query.unavailable && (
                        <button
                            type="button"
                            onClick={() => {
                                rememberResults();
                                request({ unavailable: "" });
                            }}
                        >
                            Restore catalog
                        </button>
                    )}
                    <label>
                        Per page{" "}
                        <select
                            value={query.size}
                            onChange={(event) =>
                                request({ size: sizes.find((n) => n === Number(event.target.value)) ?? initialQuery.size, page: 1 })
                            }
                        >
                            {sizes.map((size) => (
                                <option key={size}>{size}</option>
                            ))}
                        </select>
                    </label>
                </div>
                <div className={loading ? "registry-feedback" : undefined} onFocusCapture={rememberResults}>
                    <span role="status">{loading ? "Loading courses" : ""}</span>
                    {loading && (
                        <button type="button" onClick={model.cancel}>
                            Cancel
                        </button>
                    )}
                </div>
                <div className={error ? "registry-feedback" : undefined} onFocusCapture={rememberResults}>
                    <span role="alert">{error}</span>
                    {error && (
                        <>
                            <button ref={retry} type="button" onClick={() => request({})}>
                                Retry
                            </button>
                            <button type="button" onClick={model.cancel}>
                                Dismiss
                            </button>
                        </>
                    )}
                </div>
                <div className="registry-scroll" ref={scroll} aria-busy={loading}>
                    <ComplexTable
                        tableRef={table}
                        loading={loading}
                        items={rows}
                        headings={rows.length ? headings : headings.map((column) => ({ ...column, sortable: false as const }))}
                        itemComponent={CourseRow}
                        onRowClick={(id) => setCard(rows.find((course) => course.id === id))}
                        onSortChange={(sort) => request({ sort, page: 1 })}
                        currentSortColumn={accepted.query.sort}
                        pagesCount={pages}
                        currentPage={page}
                        onPageChange={(next) => request({ page: next })}
                        selectedRows={selected}
                        onSelectionChange={setSelected}
                        noItemsCaption={emptyCatalog}
                        searchConfig={{ searchPlaceholder: "Search courses", noItemsFoundBySearchCaption: noMatches }}
                        hasActiveSearch={filtered}
                        tableConfig={{
                            narrow: compact,
                            hoverable: true,
                            fullWidth: true,
                            headerCheckBoxConfig: { ariaLabel: "Select page" },
                            rowCheckBoxConfig: { ariaLabel: "Select course" }
                        }}
                        selectionBarConfig={{
                            type: "Button list",
                            selectedCountPlaceholder: (count) => count + " selected",
                            actions: [
                                {
                                    caption: "Clear selection",
                                    type: "button",
                                    onClick: () => {
                                        resultsHeading.current?.focus();
                                        setSelected([]);
                                    }
                                }
                            ]
                        }}
                        resultAnnouncement={{
                            key: accepted.key,
                            text: accepted.key ? resultText : ""
                        }}
                    />
                </div>
            </div>
        </section>
    );
}
