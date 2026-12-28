import { Suspense, useCallback, useMemo, useEffect, useRef, useState } from "react";
import { Button, Color, Dropdown, NumberInput, Switch, Text } from "@bodynarf/react.components";
import { hexToRgb, rgbToHex } from "@bodynarf/utils";
import type { Entry } from "./metadata";
import type { Values } from "./configs";
import { configs, invalid, numericLimits, frameStringLimit } from "./configs";
import Demo from "./demo";
import styles from "./workbench.module.scss";

import CodeExample from "../codeExample";
import { generateTsx } from "./generate";
import { useLocation } from "react-router";
import { useClipboard } from "@bodynarf/react.components/hooks";
import { version } from "./metadata";
import { appendEvent, type Invocation } from "./events";
import { encode, restore, scenario, presets, iconChoices as icons } from "./sharing";

const templates = import.meta.glob<string>("./examples/*.tsx", {
    query: "?raw",
    import: "default",
    eager: true
});

const Sandbox = ({ entry }: { entry: Entry }) => {
    const { name } = entry;
    const config = configs[name];
    const { search } = useLocation();
    const [opening] = useState(() => restore(entry, version, search));
    const [id, setId] = useState(opening.id);
    const [values, setValues] = useState<Values>(opening.values);
    const [applied, setApplied] = useState(opening.applied);
    const [events, setEvents] = useState<Invocation[]>([]);
    const { copy, copied } = useClipboard(1500);
    const frame = useRef<HTMLIFrameElement>(null);
    const link = useMemo(() => encode(entry, version, id, values), [entry, id, values]);
    const source = templates["./examples/" + name + ".tsx"];
    const code = useMemo(() => (source ? generateTsx(source, values) : undefined), [source, values]);
    const [revision, setRevision] = useState(0);
    const issue = invalid(name, values);
    const choose = (next: string) => {
        setId(next);
        setRevision((x) => x + 1);
        setValues(scenario(name, next));
        setEvents([]);
        setApplied(false);
    };
    const reset = () => choose("default");
    const report = useCallback(
        (event: string, ...args: unknown[]) => {
            setEvents((current) => appendEvent(current, name, event, args));
        },
        [name]
    );
    useEffect(() => {
        const receive = (message: MessageEvent) => {
            if (message.source !== frame.current?.contentWindow || message.origin !== location.origin) return;
            if (message.data?.ready === true)
                frame.current?.contentWindow?.postMessage({ name, values }, location.origin);
            if (typeof message.data?.event !== "string") return;
            const { event, args, unavailable } = message.data;
            if (unavailable === true) setEvents((current) => appendEvent(current, name, event, null));
            else if (Array.isArray(args)) report(event, ...args.slice(0, 20));
        };
        window.addEventListener("message", receive);
        return () => window.removeEventListener("message", receive);
    }, [report, name, values]);
    useEffect(() => {
        frame.current?.contentWindow?.postMessage({ name, values }, location.origin);
    }, [name, values]);
    const renderField = (key: string) => {
        const prop = entry.properties?.find((p) => p.name === key);
        const value = values[key];
        const change = (next?: string | number | boolean) => {
            const state = { ...values };
            if (config.isolated && typeof next === "string" && next.length > frameStringLimit)
                next = next.slice(0, frameStringLimit);
            if (next === undefined && key in config.initial) state[key] = config.initial[key];
            else if (next === undefined) delete state[key];
            else state[key] = next;
            setValues(state);
            setApplied(false);
        };
        const choices = config.options?.[key] ?? (key === "icon" ? icons : prop?.values);
        const label = { caption: key + (prop?.required ? " (required)" : "") };
        if (choices?.length) {
            const items = choices.map((item) => ({
                id: String(item),
                value: String(item),
                displayValue: String(item)
            }));
            return (
                <Dropdown
                    key={key}
                    items={items}
                    searchable={key === "icon"}
                    label={label}
                    placeholder="Default"
                    value={items.find((item) => item.id === String(value))}
                    deselectable={!prop?.required && !(key in config.initial)}
                    onSelect={(option) => change(choices.find((item) => String(item) === option?.id))}
                />
            );
        }
        if (prop?.type === "boolean" || typeof value === "boolean") {
            return (
                <div key={key} className={styles.toggle}>
                    <Switch
                        checked={Boolean(value ?? prop?.default === "true")}
                        label={label}
                        onValueChange={change}
                    />
                    <button
                        type="button"
                        disabled={value === undefined || value === config.initial[key]}
                        aria-label={"Restore default for " + key}
                        onClick={() => change()}
                    >
                        Default
                    </button>
                </div>
            );
        }
        if (prop?.type === "Color") {
            return (
                <Color
                    key={key}
                    label={label}
                    value={hexToRgb(String(value)) ?? undefined}
                    onValueChange={(next) => change(rgbToHex(next))}
                />
            );
        }
        if (typeof value === "number" || prop?.type === "number" || key === "pageSize") {
            const [min, max] = numericLimits(key);
            return (
                <NumberInput
                    key={key}
                    label={label}
                    min={min}
                    max={max}
                    value={typeof value === "number" && Number.isFinite(value) ? value : undefined}
                    disabled={key === "value" && values.indeterminate === true}
                    onValueChange={(next) =>
                        change(
                            Math.max(
                                min,
                                Math.min(
                                    max,
                                    Math.floor(typeof next === "number" && Number.isFinite(next) ? next : min)
                                )
                            )
                        )
                    }
                />
            );
        }
        return <Text key={key} label={label} value={String(value ?? "")} onValueChange={change} />;
    };
    return (
        <div className={styles.sandbox}>
            <section
                className={styles.preview}
                data-component={name}
                aria-label="Preview"
                key={JSON.stringify([
                    revision,
                    values.items,
                    values.pageSize,
                    values.nodes,
                    values.opened,
                    values.count,
                    values.value
                ])}
            >
                {issue ? (
                    <p role="status">{issue}</p>
                ) : config.isolated ? (
                    // eslint-disable-next-line react/iframe-missing-sandbox -- Trusted bundled page, isolated DOM for portals. No user code or external URLs.
                    <iframe
                        ref={frame}
                        title="Isolated preview"
                        src={import.meta.env.BASE_URL + "preview.html"}
                        onLoad={(event) =>
                            event.currentTarget.contentWindow?.postMessage({ name, values }, location.origin)
                        }
                    />
                ) : (
                    <Demo name={name} values={values} report={report} />
                )}
            </section>
            <details open>
                <summary>Properties</summary>
                {presets[name] ? (
                    <label>
                        <span>Scenario</span>
                        <select value={id} onChange={(event) => choose(event.target.value)}>
                            {["default", ...Object.keys(presets[name])].map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </label>
                ) : null}
                {config.fields.map(renderField)}
                {config.help ? <p>{config.help}</p> : null}
                <div className={styles.actions}>
                    <Button caption="Reset" onClick={reset} />
                    <Button
                        caption={copied ? "Copied" : "Copy link"}
                        outlined
                        disabled={!!issue}
                        onClick={() => copy(location.origin + location.pathname + link.href)}
                    />
                </div>
                {link.omitted.length > 0 ? (
                    <p role="status">
                        Custom text and private values stay on this device. The link skips{" "}
                        {link.omitted.join(", ")}.
                    </p>
                ) : null}
                {applied ? <p role="status">Shared settings applied.</p> : null}
            </details>
            <details className={styles.code} open>
                <summary>Code</summary>
                {issue ? (
                    <p>{issue}</p>
                ) : (
                    <Suspense fallback={<p>Preparing TSX…</p>}>
                        {code ? <CodeExample code={code} /> : <p role="alert">Missing example for {name}.</p>}
                    </Suspense>
                )}
            </details>
            <details className={styles.code} open>
                <summary>Events</summary>
                <button type="button" className="button is-small" onClick={() => setEvents([])}>
                    Clear events
                </button>
                <ol aria-live="polite">
                    {events.map((item) => (
                        <li key={item.n}>
                            {item.n}. {item.name} <code>{item.args}</code>
                        </li>
                    ))}
                </ol>
                {!events.length ? <p>Interact with the preview to see reported events.</p> : null}
            </details>
        </div>
    );
};
export default Sandbox;
