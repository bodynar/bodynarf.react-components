import { useEffect, useRef, useState } from "react";
import { courses, getPage, initialQuery, validatePage, type Query, type Result } from "./catalog";

type Criteria = Query & { delayed: boolean; empty: boolean; unavailable: string };
type Simulation = "normal" | "hold" | "failure" | "bad-id" | "no-summary";
const initial: Criteria = { ...initialQuery, delayed: false, empty: false, unavailable: "" };

function getResult(query: Criteria) {
    const source = query.empty ? [] : courses.filter((course) => course.id !== query.unavailable);
    return getPage(query, source);
}

function simulate(expected: Result, mode: Simulation): Result {
    if (mode === "failure") throw new Error("Could not load courses");
    if (mode === "no-summary") return { ...expected, summary: undefined };
    if (mode === "bad-id") return { ...expected, rows: expected.rows.map((row, i) => (i ? row : { ...row, id: "" })) };
    return expected;
}

export function useRegistry() {
    const [query, setQuery] = useState(initial);
    const [accepted, setAccepted] = useState(() => ({ query: initial, result: getResult(initial), key: 0 }));
    const [selected, setSelected] = useState<string[]>([]);
    const [compact, setCompact] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [held, setHeld] = useState<{ finish: (fail: boolean) => void }>();
    const serial = useRef(0);
    const active = useRef<AbortController | null>(null);
    useEffect(() => () => active.current?.abort(), []);

    function request(change: Partial<Criteria>, mode: Simulation = "normal") {
        const next = { ...query, ...change };
        const id = ++serial.current;
        active.current?.abort();
        const controller = new AbortController();
        active.current = controller;
        const current = () => !controller.signal.aborted && serial.current === id;
        setQuery(next);
        setError("");
        setLoading(next.delayed);
        if (!next.delayed) setHeld(undefined);
        if (next.search !== query.search || next.status !== query.status || next.format !== query.format || next.empty !== query.empty) {
            setSelected([]);
        }

        function finish(fail = false) {
            try {
                const expected = getResult(next);
                const result = simulate(expected, fail ? "failure" : mode);
                validatePage(result, expected);
                if (!current()) return;
                const resolved = { ...next, page: result.page };
                setQuery(resolved);
                setAccepted({ query: resolved, result, key: id });
                if (resolved.unavailable) setSelected((items) => items.filter((item) => item !== resolved.unavailable));
            } catch (reason) {
                if (current()) setError(reason instanceof Error ? reason.message : "Invalid response");
            } finally {
                if (current()) setLoading(false);
            }
        }

        if (!next.delayed) finish();
        else if (mode === "hold") {
            // Deliberately ignore abort in this transport to exercise the consumer's guard.
            setHeld({ finish });
        } else {
            const timer = window.setTimeout(finish, 280);
            controller.signal.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
        }
    }

    function cancel() {
        active.current?.abort();
        setQuery(accepted.query);
        setLoading(false);
        setError("");
    }

    function deliver(fail: boolean) {
        held?.finish(fail);
        setHeld(undefined);
    }

    return { query, accepted, selected, setSelected, compact, setCompact, request, loading, error, cancel, held: !!held, deliver };
}
