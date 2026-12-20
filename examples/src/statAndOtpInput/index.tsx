import { FC, FormEvent, ReactNode, useRef, useState } from "react";

import Stat, { StatProps, StatWrapper } from "@bodynarf/react.components/components/stat";
import Icon from "@bodynarf/react.components/components/icon";
import OtpInput from "@bodynarf/react.components/components/otpInput";
import { ElementColor, ElementSize, StatTrendDirection, ValidationState, ValidationStatus } from "@bodynarf/react.components";

/** Kind of the icon of the result stat */
type IconKind = "none" | "name" | "node";

const RESULT_ICONS: Array<{ label: string; value: IconKind }> = [
    { label: "none", value: "none" },
    { label: "string", value: "name" },
    { label: "ReactNode", value: "node" }
];

const RESULT_ICON_NODES: Record<IconKind, StatProps["icon"]> = {
    none: undefined,
    name: "cart",
    node: <>📦</>
};

const WRAPPERS: Array<{ label: string; value: StatWrapper | undefined }> = [
    { label: "default", value: undefined },
    { label: "box", value: "box" },
    { label: "none", value: "none" }
];

const SIZES: Array<{ label: string; caption: string; value: ElementSize | undefined }> = [
    { label: "default", caption: "", value: undefined },
    { label: "small", caption: "Small", value: ElementSize.Small },
    { label: "normal", caption: "Normal", value: ElementSize.Normal },
    { label: "medium", caption: "Medium", value: ElementSize.Medium },
    { label: "large", caption: "Large", value: ElementSize.Large }
];

const VALUE_COLORS: Array<{ label: string; value: ElementColor | undefined }> = [
    { label: "default", value: undefined },
    { label: "primary", value: ElementColor.Primary },
    { label: "link", value: ElementColor.Link },
    { label: "info", value: ElementColor.Info },
    { label: "success", value: ElementColor.Success },
    { label: "warning", value: ElementColor.Warning },
    { label: "danger", value: ElementColor.Danger }
];

const BADGE_COLORS: Array<{ label: string; value: ElementColor }> = [
    { label: "default", value: ElementColor.Default },
    { label: "primary", value: ElementColor.Primary },
    { label: "success", value: ElementColor.Success },
    { label: "danger", value: ElementColor.Danger }
];

const RESULT_TREND = { label: "+12% vs last month", direction: StatTrendDirection.Up };

const VALID_CODE: ValidationState = { status: ValidationStatus.Valid, messages: ["Confirmed"] };

const INVALID_CODE: ValidationState = { status: ValidationStatus.Invalid, messages: ["The code has expired, request a new one"] };

/** A dashed frame that shows the bounds of a stat without a wrapper */
const Frame: FC<{ children: ReactNode }> = ({ children }) => <div style={{ border: "1px dashed #dbdbdb", padding: "4px" }}>{children}</div>;

type ChoiceProps<T> = {
    /** Name of the prop */
    label: ReactNode;
    options: Array<{ label: string; value: T }>;
    value: T;
    /** Explanation under the control */
    children: ReactNode;
    /** The buttons are disabled while the prop has no effect */
    disabled?: boolean;
    onChange: (value: T) => void;
};

/** Buttons for the values of a prop */
const Choice = <T,>({ label, options, value, children, disabled, onChange }: ChoiceProps<T>) => (
    <div className="field">
        <label className="label">{label}</label>

        <div className="buttons">
            {options.map((option) => (
                <button
                    key={option.label}
                    type="button"
                    className={`button is-small ${value === option.value ? "is-primary" : ""}`}
                    disabled={disabled}
                    onClick={() => onChange(option.value)}
                >
                    {option.label}
                </button>
            ))}
        </div>

        <p className="help">{children}</p>
    </div>
);

/** Stat + OtpInput examples */
const StatAndOtpInputExamples: FC = () => {
    const [wrapper, setWrapper] = useState<StatWrapper | undefined>(undefined);
    const [size, setSize] = useState<ElementSize | undefined>(undefined);
    const [valueColor, setValueColor] = useState<ElementColor | undefined>(undefined);
    const [badgeColor, setBadgeColor] = useState<ElementColor>(ElementColor.Primary);
    const [iconKind, setIconKind] = useState<IconKind>("name");
    const [prefix, setPrefix] = useState("$");
    const [suffix, setSuffix] = useState("");
    const [withTrend, setWithTrend] = useState(true);
    const [loading, setLoading] = useState(false);
    const [demoLoading, setDemoLoading] = useState(false);

    const [otp6, setOtp6] = useState("");
    const [otp4, setOtp4] = useState("");
    const [otpPwd, setOtpPwd] = useState("");
    const [otpAlph, setOtpAlph] = useState("");
    const [otpDis, setOtpDis] = useState("123456");
    const [otpForm, setOtpForm] = useState("");
    const [submittedCode, setSubmittedCode] = useState("");
    const otpRef = useRef<HTMLInputElement>(null);

    const onCodeSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setSubmittedCode(String(new FormData(event.currentTarget).get("code") ?? ""));
    };

    return (
        <section className="section">
            <div className="container">
                {/* ── Stat ─────────────────────────────────────────────── */}
                <h1 className="title is-3">Stat</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic stats grid</p>
                    <div className="columns is-multiline">
                        <div className="column is-3">
                            <Stat value="1,284" label="Total Users" icon="people" color={ElementColor.Primary} />
                        </div>
                        <div className="column is-3">
                            <Stat value="$48,900" label="Revenue" icon="currency-dollar" color={ElementColor.Success} />
                        </div>
                        <div className="column is-3">
                            <Stat value="93%" label="Uptime" icon="shield-check" color={ElementColor.Info} />
                        </div>
                        <div className="column is-3">
                            <Stat value="14" label="Open Issues" icon="exclamation-triangle" color={ElementColor.Warning} />
                        </div>
                    </div>
                </div>

                {/* With trends */}
                <div className="box">
                    <p className="subtitle is-5">With trends</p>
                    <div className="columns is-multiline">
                        <div className="column is-4">
                            <Stat
                                value="2,540"
                                label="Monthly Signups"
                                icon="person-plus"
                                color={ElementColor.Primary}
                                trend={{ label: "+12% vs last month", direction: StatTrendDirection.Up }}
                            />
                        </div>
                        <div className="column is-4">
                            <Stat
                                value="$12,340"
                                label="Expenses"
                                icon="cart"
                                color={ElementColor.Danger}
                                trend={{ label: "+3% vs last month", direction: StatTrendDirection.Down }}
                            />
                        </div>
                        <div className="column is-4">
                            <Stat
                                value="99.2%"
                                label="Availability"
                                icon="activity"
                                color={ElementColor.Success}
                                trend={{ label: "No change", direction: StatTrendDirection.Neutral }}
                            />
                        </div>
                    </div>
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Color variants</p>
                    <div className="columns is-multiline">
                        {(
                            [
                                [ElementColor.Default, "Default"],
                                [ElementColor.Primary, "Primary"],
                                [ElementColor.Link, "Link"],
                                [ElementColor.Info, "Info"],
                                [ElementColor.Success, "Success"],
                                [ElementColor.Warning, "Warning"],
                                [ElementColor.Danger, "Danger"]
                            ] as const
                        ).map(([c, label]) => (
                            <div key={c} className="column is-3">
                                <Stat value="42" label={label} icon="clipboard-data" style={c} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* No icon */}
                <div className="box">
                    <p className="subtitle is-5">Without icon</p>
                    <div className="columns">
                        <div className="column is-4">
                            <Stat value="500 ms" label="P95 Latency" color={ElementColor.Warning} />
                        </div>
                        <div className="column is-4">
                            <Stat value="0" label="Critical Alerts" color={ElementColor.Danger} />
                        </div>
                    </div>
                </div>

                {/* Configuration of one stat */}
                <div className="box">
                    <p className="subtitle is-5">Configuration</p>

                    <p className="help mb-5">
                        Everything on the left configures the stat on the right. Without the props the stat is the <code>box</code> of the
                        grids above.
                    </p>

                    <div className="columns">
                        <div className="column is-6-desktop">
                            <Choice
                                label={
                                    <>
                                        Wrapper (<code>wrapper</code>)
                                    </>
                                }
                                options={WRAPPERS}
                                value={wrapper}
                                onChange={setWrapper}
                            >
                                The default is <code>box</code>. <code>none</code> is a bare block without background, shadow and padding.
                            </Choice>

                            <Choice
                                label={
                                    <>
                                        Size (<code>size</code>)
                                    </>
                                }
                                options={SIZES}
                                value={size}
                                onChange={setSize}
                            >
                                Scales the value, the label, the trend and the icon badge. The default is <code>normal</code>.
                            </Choice>

                            <Choice
                                label={
                                    <>
                                        Value color (<code>valueColor</code>)
                                    </>
                                }
                                options={VALUE_COLORS}
                                value={valueColor}
                                onChange={setValueColor}
                                disabled={loading}
                            >
                                Colors the value with its prefix and suffix; the default is the text color.{" "}
                                {loading
                                    ? "No effect while loading is set: the value is replaced by a placeholder."
                                    : "The icon badge keeps its own color."}
                            </Choice>

                            <Choice
                                label={
                                    <>
                                        Icon badge color (<code>style</code>)
                                    </>
                                }
                                options={BADGE_COLORS}
                                value={badgeColor}
                                onChange={setBadgeColor}
                                disabled={iconKind === "none"}
                            >
                                Colors the badge of the icon only, the value is not affected.
                                {iconKind === "none" ? " No effect without an icon." : ""}
                            </Choice>

                            <Choice
                                label={
                                    <>
                                        Icon (<code>icon</code>)
                                    </>
                                }
                                options={RESULT_ICONS}
                                value={iconKind}
                                onChange={setIconKind}
                            >
                                A Bootstrap icon name (without <code>bi-</code>) or any React node rendered inside the badge.
                            </Choice>

                            <div className="field">
                                <label className="label">
                                    Prefix (<code>prefix</code>) and suffix (<code>suffix</code>)
                                </label>

                                <div className="is-flex">
                                    <div className="control" style={{ width: "6rem" }}>
                                        <input
                                            className="input is-small"
                                            type="text"
                                            placeholder="empty"
                                            disabled={loading}
                                            value={prefix}
                                            onChange={(e) => setPrefix(e.target.value)}
                                        />
                                    </div>

                                    <div className="control ml-2" style={{ width: "6rem" }}>
                                        <input
                                            className="input is-small"
                                            type="text"
                                            placeholder="empty"
                                            disabled={loading}
                                            value={suffix}
                                            onChange={(e) => setSuffix(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <p className="help">
                                    The first field is shown before the value, the second after it; an empty field renders nothing.{" "}
                                    {loading ? "No effect while loading is set." : "They are smaller than the value and follow its color."}
                                </p>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={withTrend}
                                        disabled={loading}
                                        onChange={(e) => setWithTrend(e.target.checked)}
                                    />{" "}
                                    Trend (<code>trend</code>)
                                </label>
                            </div>
                            <p className="help">
                                {loading
                                    ? "No effect while loading is set: the trend is not rendered."
                                    : "The badge under the label, like in the grid above."}
                            </p>

                            <div className="field">
                                <label className="checkbox">
                                    <input type="checkbox" checked={loading} onChange={(e) => setLoading(e.target.checked)} /> Loading (
                                    <code>loading</code>)
                                </label>
                            </div>
                            <p className="help">
                                A placeholder is shown in place of the value. The label and the icon stay, the root carries{" "}
                                <code>aria-busy=&quot;true&quot;</code>.
                            </p>
                        </div>

                        <div className="column is-6-desktop">
                            <p className="help mb-1">Result</p>

                            <Frame>
                                <Stat
                                    value={1284}
                                    label="Orders this month"
                                    wrapper={wrapper}
                                    size={size}
                                    valueColor={valueColor}
                                    style={badgeColor}
                                    icon={RESULT_ICON_NODES[iconKind]}
                                    prefix={prefix === "" ? undefined : prefix}
                                    suffix={suffix === "" ? undefined : suffix}
                                    trend={withTrend ? RESULT_TREND : undefined}
                                    loading={loading}
                                />
                            </Frame>

                            <p className="help">The dashed frame is the bounds of the stat: it is as wide as its container.</p>
                        </div>
                    </div>
                </div>

                {/* Wrappers */}
                <div className="box">
                    <p className="subtitle is-5">Wrappers</p>

                    <div className="columns">
                        {WRAPPERS.slice(1).map((option) => (
                            <div key={option.label} className="column">
                                <p className="help mb-1">
                                    <code>wrapper=&quot;{option.label}&quot;</code>
                                </p>

                                <Frame>
                                    <Stat value="318" label="Active projects" icon="kanban" wrapper={option.value} />
                                </Frame>
                            </div>
                        ))}
                    </div>

                    <p className="help">The dashed frames show the bounds of the stats: without a wrapper the stat is a bare block.</p>
                </div>

                {/* Prefix and suffix */}
                <div className="box">
                    <p className="subtitle is-5">Prefix and suffix</p>

                    <div className="columns is-multiline">
                        <div className="column is-3">
                            <Stat value={48900} label="Revenue" prefix="$" icon="currency-dollar" style={ElementColor.Success} />
                        </div>
                        <div className="column is-3">
                            <Stat
                                value="93.4"
                                label="Success rate"
                                suffix={
                                    <>
                                        <Icon name="check-lg" />%
                                    </>
                                }
                            />
                        </div>
                        <div className="column is-3">
                            <Stat value="512" label="Memory usage" prefix="≈" suffix="MB" icon="memory" />
                        </div>
                        <div className="column is-3">
                            <Stat value={-42} label="Temperature" suffix="°C" icon="thermometer-snow" style={ElementColor.Info} />
                        </div>
                    </div>

                    <p className="help">
                        Text and React nodes, a currency sign, a unit or a percent sign. They are smaller than the value and follow its
                        color.
                    </p>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>

                    <div className="columns">
                        {SIZES.slice(1).map((option) => (
                            <div key={option.label} className="column">
                                <Stat value="2,048" label={option.caption} icon="graph-up" size={option.value} />
                            </div>
                        ))}
                    </div>

                    <p className="help">
                        The default is <code>normal</code>. The size scales the value, the label, the trend and the icon badge.
                    </p>
                </div>

                {/* Value color */}
                <div className="box">
                    <p className="subtitle is-5">Value colors</p>

                    <div className="columns is-multiline">
                        {VALUE_COLORS.slice(1).map((option) => (
                            <div key={option.label} className="column is-3">
                                <Stat
                                    value="1,024"
                                    label={option.label}
                                    icon="droplet"
                                    style={ElementColor.Default}
                                    valueColor={option.value}
                                />
                            </div>
                        ))}
                    </div>

                    <p className="help">
                        <code>valueColor</code> colors the value, the prefix and the suffix. The icon badge is colored by <code>style</code>{" "}
                        / <code>color</code> — here it is the default one.
                    </p>
                </div>

                {/* Loading */}
                <div className="box">
                    <p className="subtitle is-5">Loading</p>

                    <div className="field">
                        <div className="control">
                            <button
                                type="button"
                                className={`button is-small ${demoLoading ? "is-primary" : ""}`}
                                onClick={() => setDemoLoading(!demoLoading)}
                            >
                                {demoLoading ? "Loaded" : "Loading"}
                            </button>
                        </div>
                    </div>
                    <p className="help mt-2">
                        Toggle the <code>loading</code> prop of the two stats below.
                    </p>

                    <div className="columns">
                        <div className="column is-4">
                            <Stat value="1,284" label="Total Users" icon="people" trend={RESULT_TREND} loading={demoLoading} />
                        </div>
                        <div className="column is-4">
                            <Stat
                                value={48900}
                                label="Revenue"
                                icon="currency-dollar"
                                style={ElementColor.Success}
                                prefix="$"
                                loading={demoLoading}
                            />
                        </div>
                    </div>

                    <p className="help">
                        The value is replaced by a placeholder; the prefix, the suffix and the trend are not rendered while the stat is
                        loading.
                    </p>
                </div>

                {/* Custom icon */}
                <div className="box">
                    <p className="subtitle is-5">Custom icon</p>

                    <div className="columns is-multiline">
                        <div className="column is-4">
                            <Stat value="2,048" label="Downloads" icon={<Icon name="cloud-arrow-down-fill" size={ElementSize.Large} />} />
                        </div>
                        <div className="column is-4">
                            <Stat
                                value="14"
                                label="Deliveries"
                                icon={
                                    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor">
                                        <path d="M8 1l2 4.5 5 .5-3.7 3.3L12.3 14 8 11.6 3.7 14l1-4.7L1 6l5-.5z" />
                                    </svg>
                                }
                                style={ElementColor.Warning}
                            />
                        </div>
                        <div className="column is-4">
                            <Stat value="97" label="Satisfaction" icon={<>⭐</>} style={ElementColor.Success} />
                        </div>
                    </div>

                    <p className="help">
                        <code>icon</code> takes a Bootstrap icon name (the grids above) or any React node. The badge of the icon is the
                        same, its size comes from <code>size</code>.
                    </p>
                </div>

                {/* ── OtpInput ─────────────────────────────────────────── */}
                <h1 className="title is-3 mt-6">OtpInput</h1>

                {/* Default 6-digit */}
                <div className="box">
                    <p className="subtitle is-5">Default (6 digits)</p>
                    <OtpInput value={otp6} onChange={setOtp6} autoFocus />
                    <p className="help mt-2">
                        Value: <code>{otp6 || "—"}</code>
                    </p>
                </div>

                {/* 4-digit */}
                <div className="box">
                    <p className="subtitle is-5">4-digit PIN</p>
                    <OtpInput value={otp4} onChange={setOtp4} length={4} />
                    <p className="help mt-2">
                        Value: <code>{otp4 || "—"}</code>
                    </p>
                </div>

                {/* Password */}
                <div className="box">
                    <p className="subtitle is-5">Password type</p>
                    <OtpInput value={otpPwd} onChange={setOtpPwd} type="password" />
                    <p className="help mt-2">
                        Value: <code>{otpPwd || "—"}</code>
                    </p>
                </div>

                {/* Alphanumeric */}
                <div className="box">
                    <p className="subtitle is-5">Alphanumeric (numbersOnly=false)</p>
                    <p className="help mb-2">
                        Any character goes, one per cell. Pasting <code>AB-CD</code> or <code>AB CD</code> fills the cells with the letters
                        only; a typed character lands at the caret, even in front of an occupied cell.
                    </p>
                    <OtpInput value={otpAlph} onChange={setOtpAlph} numbersOnly={false} />
                    <p className="help mt-2">
                        Value: <code>{otpAlph || "—"}</code>
                    </p>
                </div>

                {/* Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Disabled</p>
                    <OtpInput value={otpDis} onChange={setOtpDis} disabled />
                </div>

                {/* Label, uncontrolled value and form name */}
                <div className="box">
                    <p className="subtitle is-5">Label, uncontrolled value and form name</p>
                    <OtpInput
                        ref={otpRef}
                        id="signup-code"
                        label="Confirmation code"
                        name="code"
                        defaultValue="1234"
                        onChange={setOtpForm}
                        getCellLabel={(index, length) => `Code digit ${index + 1} of ${length}`}
                    />
                    <div className="buttons mt-2">
                        <button type="button" className="button is-small" onClick={() => otpRef.current?.focus()}>
                            Focus the first cell
                        </button>
                    </div>
                    <p className="help">
                        Value: <code>{otpForm || "—"}</code>
                    </p>
                    <p className="help">
                        <code>label</code> names the group and is bound to the first cell, <code>ref</code> points at it. <code>name</code>{" "}
                        adds a hidden input with the whole value, so a native form submits the field. Every cell takes its accessible name
                        from <code>getCellLabel</code>
                    </p>
                </div>

                {/* Required, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Required, hint and validation</p>

                    <form onSubmit={onCodeSubmit}>
                        <OtpInput
                            id="demo-code"
                            label="Verification code"
                            name="code"
                            length={4}
                            required
                            hint={{ content: "Four digits from the message" }}
                        />
                        <button type="submit" className="button is-small is-primary">
                            Submit
                        </button>
                    </form>
                    <p className="help mt-1">
                        Submitted <code>code</code>: <strong>{submittedCode || "(not submitted)"}</strong>
                    </p>
                    <p className="help">
                        <code>required</code> goes to every cell: the browser blocks the submit until all four are filled in. The hidden
                        input of <code>name</code> carries the whole value; the hint is linked to the group with{" "}
                        <code>aria-describedby</code>
                    </p>

                    <hr />
                    <p className="help mb-2">Validation states — the cells take the state color:</p>
                    <div className="columns">
                        <div className="column is-6">
                            <OtpInput label="Email code" defaultValue="482913" validationState={VALID_CODE} />
                        </div>
                        <div className="column is-6">
                            <OtpInput label="SMS code" defaultValue="4829" validationState={INVALID_CODE} />
                        </div>
                    </div>
                    <p className="help">
                        An invalid state is reported through <code>aria-invalid</code>. The message stands under the cells, as in the other
                        fields
                    </p>

                    <hr />
                    <p className="help mb-2">
                        Without a visible label: <code>ariaLabel</code> names the group of cells
                    </p>
                    <OtpInput ariaLabel="One-time password" length={4} />
                    <p className="help">
                        Every cell keeps its own name from <code>getCellLabel</code>. With <code>label</code> set the visible label names
                        the group and <code>ariaLabel</code> has no effect
                    </p>
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Color variants</p>
                    <div className="is-flex" style={{ flexDirection: "column", gap: "1rem" }}>
                        {(
                            [
                                [ElementColor.Default, "Default"],
                                [ElementColor.Primary, "Primary"],
                                [ElementColor.Success, "Success"],
                                [ElementColor.Warning, "Warning"],
                                [ElementColor.Danger, "Danger"],
                                [ElementColor.Info, "Info"]
                            ] as const
                        ).map(([c, label]) => (
                            <div key={c} className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                                <span className="has-text-grey is-size-7" style={{ width: 60 }}>
                                    {label}
                                </span>
                                <OtpInput value="" onChange={() => {}} color={c} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="is-flex" style={{ flexDirection: "column", gap: "1rem" }}>
                        {(
                            [
                                [ElementSize.Small, "Small"],
                                [ElementSize.Normal, "Normal"],
                                [ElementSize.Medium, "Medium"],
                                [ElementSize.Large, "Large"]
                            ] as const
                        ).map(([s, label]) => (
                            <div key={s} className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                                <span className="has-text-grey is-size-7" style={{ width: 60 }}>
                                    {label}
                                </span>
                                <OtpInput value="" onChange={() => {}} size={s} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default StatAndOtpInputExamples;
