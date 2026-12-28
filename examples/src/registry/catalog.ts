import type { SortColumn } from "@bodynarf/react.components";

export const statuses = ["Published", "Draft", "Archived"] as const;
export const formats = ["Workshop", "Self-paced", "Seminar"] as const;
export const sizes = [8, 16, 32] as const;

export type Course = {
    id: string;
    title: string;
    instructor: string;
    status: (typeof statuses)[number];
    format: (typeof formats)[number];
};

export const courses: readonly Course[] = [
    { id: "c01", title: "Design foundations", instructor: "Mia Chen", status: "Published", format: "Workshop" },
    { id: "c02", title: "Research methods", instructor: "Jon Reed", status: "Draft", format: "Seminar" },
    { id: "c03", title: "Color and contrast", instructor: "Eva Novak", status: "Published", format: "Self-paced" },
    { id: "c04", title: "Writing for interfaces", instructor: "Alex Patel", status: "Published", format: "Workshop" },
    { id: "c05", title: "Motion studies", instructor: "Noah Park", status: "Archived", format: "Seminar" },
    { id: "c06", title: "Typography in context", instructor: "Eva Novak", status: "Draft", format: "Workshop" },
    { id: "c07", title: "Accessible forms", instructor: "Mia Chen", status: "Published", format: "Self-paced" },
    { id: "c08", title: "Usability testing", instructor: "Jon Reed", status: "Published", format: "Seminar" },
    { id: "c09", title: "Content strategy", instructor: "Alex Patel", status: "Draft", format: "Self-paced" },
    { id: "c10", title: "Interaction design", instructor: "Noah Park", status: "Published", format: "Workshop" },
    { id: "c11", title: "Building a design system", instructor: "Mia Chen", status: "Published", format: "Seminar" },
    { id: "c12", title: "Data visualization", instructor: "Eva Novak", status: "Draft", format: "Workshop" },
    { id: "c13", title: "Paper prototyping", instructor: "Noah Park", status: "Archived", format: "Workshop" },
    { id: "c14", title: "Mobile navigation", instructor: "Jon Reed", status: "Published", format: "Self-paced" },
    { id: "c15", title: "Inclusive language", instructor: "Alex Patel", status: "Draft", format: "Seminar" },
    { id: "c16", title: "Keyboard navigation", instructor: "Mia Chen", status: "Published", format: "Workshop" }
];

export type Query = {
    search: string;
    status: string;
    format: string;
    page: number;
    size: (typeof sizes)[number];
    sort?: SortColumn;
    scope: "All" | "Filtered";
};

export const initialQuery: Readonly<Query> = { search: "", status: "", format: "", page: 1, size: 8, scope: "All" };
export type Summary = { total: number; counts: number[] };
export type Result = { rows: Course[]; page: number; total: number; summary?: Summary };

const uniqueIds = (rows: readonly Course[]) => {
    if (rows.some(({ id }) => typeof id !== "string" || !id.trim()) || new Set(rows.map(({ id }) => id)).size !== rows.length) {
        throw new Error("Missing or duplicate course ID");
    }
};

export function getPage(query: Query, catalog: readonly Course[] = courses): Result {
    if (!sizes.includes(query.size) || !Number.isSafeInteger(query.page) || query.page < 1) throw new Error("Invalid course pagination");
    if (query.sort && query.sort.columnName !== "title") throw new Error("Unsupported sort column");
    uniqueIds(catalog);
    const text = query.search.trim().toLowerCase();
    const filtered = catalog.filter(
        (course) =>
            (!query.status || query.status === course.status) &&
            (!query.format || query.format === course.format) &&
            (course.title.toLowerCase().includes(text) || course.instructor.toLowerCase().includes(text))
    );
    const scope = query.scope === "All" ? catalog : filtered;
    const summary = { total: scope.length, counts: statuses.map((status) => scope.filter((course) => course.status === status).length) };
    const { sort, size } = query;
    if (sort) {
        filtered.sort((a, b) => a.title.localeCompare(b.title, "en") * (sort.ascending ? 1 : -1));
    }
    const page = Math.max(1, Math.min(query.page, Math.ceil(filtered.length / size)));
    return { rows: filtered.slice((page - 1) * size, page * size), page, total: filtered.length, summary };
}

// This demo knows the expected page because it also owns the simulated source.
export function validatePage(response: Result, expected: Result) {
    uniqueIds(response.rows);
    if (
        response.total !== expected.total ||
        response.page !== expected.page ||
        response.rows.length !== expected.rows.length ||
        response.rows.some((row, i) => row.id !== expected.rows[i].id)
    ) {
        throw new Error("Unexpected course page");
    }
    const { summary } = response;
    if (
        summary &&
        (summary.total !== expected.summary?.total ||
            summary.counts.length !== statuses.length ||
            summary.counts.some((count, i) => count !== expected.summary?.counts[i]))
    ) {
        throw new Error("Unexpected course summary");
    }
}
