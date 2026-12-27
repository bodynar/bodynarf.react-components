import { type FC, useRef, useState } from "react";
import { Alert, ComplexTable, type ComplexTableItemProps, ElementColor, Search, type SortColumn, Tag } from "@bodynarf/react.components";

import "./style.scss";

const courses = [
    { id: "1", name: "Design", published: true },
    { id: "2", name: "IntroductionToBuildingAccessibleOnlineLearningEnvironmentsAndKeyboardNavigation", published: false },
    { id: "3", name: "Forms", published: true },
    { id: "4", name: "Typography", published: false }
];

const CourseRow: FC<ComplexTableItemProps<(typeof courses)[number]>> = ({ item, selectionCell, selected }) => (
    <tr className={selected ? "is-selected" : undefined}>
        {selectionCell}
        <td>{item.name}</td>
        <td>
            <Tag content={item.published ? "Published" : "Draft"} style={item.published ? ElementColor.Success : ElementColor.Warning} />
        </td>
    </tr>
);

type Query = { search: string; page: number; sort?: SortColumn; empty?: boolean };
type Request = { key: number; query: Query };

const pageSize = 2;
const first: Query = { search: "", page: 1 };

function resolvePage({ key, query }: Request) {
    const matches = query.empty ? [] : courses.filter(({ name }) => name.toLowerCase().includes(query.search.trim().toLowerCase()));
    const { sort, page } = query;
    if (sort) matches.sort((a, b) => a.name.localeCompare(b.name) * (sort.ascending ? 1 : -1));
    const pages = Math.ceil(matches.length / pageSize);
    return {
        query,
        pages,
        items: matches.slice((page - 1) * pageSize, page * pageSize),
        announcement: {
            key,
            text: matches.length
                ? `${matches.length} ${matches.length === 1 ? "course" : "courses"}, page ${page} of ${pages}`
                : "Zero courses"
        }
    };
}

const CourseTable: FC<{ theme: "light" | "dark" }> = ({ theme }) => {
    const [active, setActive] = useState(true);
    const [compact, setCompact] = useState(false);
    const [selected, setSelected] = useState(["1"]);
    const [result, setResult] = useState(() => resolvePage({ key: 0, query: first }));
    const [pending, setPending] = useState<Request>();
    const [failed, setFailed] = useState<Query>();
    const [late, setLate] = useState<Request>();
    const [initial, setInitial] = useState(false);
    const sequence = useRef(0);
    const start = useRef<HTMLButtonElement>(null);

    // The operator controls completion order, including delivery after cancellation.
    const accept = (request: Request) => {
        if (sequence.current !== request.key) return;
        setResult(resolvePage(request));
        setPending(undefined);
        setFailed(undefined);
        setInitial(false);
    };
    const load = (query: Query, wait = false) => {
        const request = { key: ++sequence.current, query };
        setFailed(undefined);
        if (wait) setPending(request);
        else accept(request);
    };
    const query = result.query;
    const caption = initial ? "" : "No courses yet";
    const title = theme === "light" ? "Light" : "Dark";

    return (
        <section className="course-sample" data-bbr-theme={active ? theme : undefined} aria-label={title}>
            <header>
                <h3>{title}</h3>
                <button type="button" className="button is-small" onClick={() => setActive(!active)}>
                    {active ? "Remove theme" : "Restore theme"}
                </button>
                <button type="button" className="button is-small" aria-pressed={compact} onClick={() => setCompact(!compact)}>
                    Compact
                </button>
            </header>
            <Search
                caption="Find courses"
                searchType="byTyping"
                clearable
                disabled={initial}
                value={initial ? "" : query.search}
                onSearch={(search) => load({ ...first, search })}
            />
            <div className="course-controls">
                <button
                    type="button"
                    ref={start}
                    onClick={() => {
                        setInitial(true);
                        load(first, true);
                    }}
                >
                    Start over
                </button>
                <button type="button" onClick={() => load({ ...first, empty: true })}>
                    Empty source
                </button>
                <button type="button" onClick={() => load(first)}>
                    Show courses
                </button>
                {!initial && (
                    <button type="button" onClick={() => load({ ...first, page: 2 }, true)}>
                        Slow page 2
                    </button>
                )}
                {pending && (
                    <>
                        <button
                            type="button"
                            onClick={() => {
                                accept(pending);
                                start.current?.focus();
                            }}
                        >
                            Complete
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                sequence.current++;
                                setFailed(pending.query);
                                setPending(undefined);
                                start.current?.focus();
                            }}
                        >
                            Fail
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                sequence.current++;
                                setLate(pending);
                                setPending(undefined);
                                setInitial(false);
                                start.current?.focus();
                            }}
                        >
                            Cancel
                        </button>
                    </>
                )}
                {late && (
                    <button
                        type="button"
                        onClick={() => {
                            accept(late);
                            setLate(undefined);
                            start.current?.focus();
                        }}
                    >
                        Deliver late
                    </button>
                )}
            </div>
            <span className="is-sr-only" role="status">
                {pending ? "Loading courses" : ""}
            </span>
            {failed && (
                <Alert style={ElementColor.Danger}>
                    <span role="alert">Could not load courses</span>{" "}
                    <button
                        type="button"
                        onClick={() => {
                            load(failed, true);
                            start.current?.focus();
                        }}
                    >
                        Retry
                    </button>
                </Alert>
            )}
            <div className="course-scroll">
                <ComplexTable
                    items={initial ? [] : result.items}
                    headings={[
                        { name: "name", caption: "Course", sortable: !initial && result.items.length > 0 },
                        { caption: "Status", sortable: false }
                    ]}
                    itemComponent={CourseRow}
                    loading={!!pending}
                    noItemsCaption={caption}
                    hasActiveSearch={!initial && !!query.search.trim()}
                    searchConfig={{ searchPlaceholder: "Find courses", noItemsFoundBySearchCaption: "No matches" }}
                    resultAnnouncement={result.announcement.key === 0 ? { key: 0, text: "" } : result.announcement}
                    pagesCount={result.pages}
                    currentPage={query.page}
                    currentSortColumn={query.sort}
                    onPageChange={(page) => load({ ...query, page })}
                    onSortChange={(sort) => load({ ...query, sort, page: 1 })}
                    tableConfig={{
                        narrow: compact,
                        hoverable: true,
                        zebra: true,
                        fullWidth: true,
                        rowCheckBoxConfig: { ariaLabel: "Select course" },
                        headerCheckBoxConfig: { ariaLabel: "Select page" }
                    }}
                    selectionBarConfig={{ type: "Button list", actions: [], selectedCountPlaceholder: (count) => `${count} selected` }}
                    selectedRows={selected}
                    onSelectionChange={setSelected}
                />
            </div>
        </section>
    );
};

const LocalTables: FC = () => (
    <div className="course-samples">
        <h2 className="subtitle is-5">Local table themes</h2>
        <p>
            Start over simulates a first request. Choose Complete or Fail, then Retry. Cancel a slow page, show courses and deliver the late
            response to check that page one stays visible.
        </p>
        <CourseTable theme="light" />
        <CourseTable theme="dark" />
    </div>
);

export default LocalTables;
