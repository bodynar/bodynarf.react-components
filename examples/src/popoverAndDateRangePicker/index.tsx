import { FC, useState } from "react";

import Popover from "@bodynarf/react.components/components/popover";
import DateRangePicker from "@bodynarf/react.components/components/dateRangePicker";
import { DateRange, ElementColor, ElementSize, PopoverPosition, PopoverTriggerType } from "@bodynarf/react.components";

// ─── Popover ──────────────────────────────────────────────────────────────────

/** All Popover + DateRangePicker component variations */
const PopoverAndDateRangePickerExamples: FC = () => {
    const [controlled, setControlled] = useState(false);
    const [range1, setRange1] = useState<DateRange>({ start: undefined, end: undefined });
    const [range2, setRange2] = useState<DateRange>({ start: new Date(2026, 3, 5), end: new Date(2026, 3, 18) });
    const [range3, setRange3] = useState<DateRange>({ start: undefined, end: undefined });

    return (
        <section className="section">
            <div className="container">

                {/* ── Popover ──────────────────────────────────────────── */}
                <h1 className="title is-3">Popover</h1>

                {/* Positions */}
                <div className="box">
                    <p className="subtitle is-5">Positions</p>
                    <p className="help mb-4">
                        <code>position</code>: Top, Bottom (default), Left, Right.
                    </p>
                    <div className="is-flex" style={{ gap: "1.5rem", flexWrap: "wrap" }}>
                        {(["bottom", "top", "left", "right"] as const).map(pos => (
                            <Popover key={pos} position={pos as PopoverPosition}>
                                <Popover.Trigger>
                                    <button type="button" className="button is-light is-small">{pos}</button>
                                </Popover.Trigger>
                                <Popover.Content>
                                    <div className="p-3" style={{ minWidth: 140 }}>
                                        Popover on <strong>{pos}</strong>
                                    </div>
                                </Popover.Content>
                            </Popover>
                        ))}
                    </div>
                </div>

                {/* Controlled */}
                <div className="box">
                    <p className="subtitle is-5">Controlled mode</p>
                    <p className="help mb-4">Parent owns <code>visible</code> + <code>onToggle</code>.</p>
                    <div className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                        <Popover visible={controlled} onToggle={setControlled}>
                            <Popover.Trigger>
                                <button type="button" className="button is-primary is-light">Trigger</button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <div className="p-3">
                                    <p className="mb-2">Controlled popover</p>
                                    <button type="button" className="button is-small is-danger is-light" onClick={() => setControlled(false)}>
                                        Close
                                    </button>
                                </div>
                            </Popover.Content>
                        </Popover>
                        <span className={`tag ${controlled ? "is-primary" : "is-light"}`}>
                            {controlled ? "open" : "closed"}
                        </span>
                    </div>
                </div>

                {/* Rich content */}
                <div className="box">
                    <p className="subtitle is-5">Rich content</p>
                    <Popover>
                        <Popover.Trigger>
                            <button type="button" className="button is-info is-light">
                                <span className="icon"><i className="bi bi-info-circle" /></span>
                                <span>User info</span>
                            </button>
                        </Popover.Trigger>
                        <Popover.Content>
                            <div className="p-4" style={{ minWidth: 200 }}>
                                <div className="is-flex is-align-items-center mb-2" style={{ gap: "0.75rem" }}>
                                    <span className="icon is-large" style={{ fontSize: "2rem" }}>👤</span>
                                    <div>
                                        <p className="is-size-6 has-text-weight-bold">Alice Johnson</p>
                                        <p className="is-size-7 has-text-grey">alice@example.com</p>
                                    </div>
                                </div>
                                <hr className="my-2" />
                                <p className="is-size-7">Role: <strong>Administrator</strong></p>
                                <p className="is-size-7">Last login: <strong>today</strong></p>
                            </div>
                        </Popover.Content>
                    </Popover>
                </div>

                {/* Hover trigger */}
                <div className="box">
                    <p className="subtitle is-5">Hover trigger</p>
                    <p className="help mb-4">
                        <code>trigger="hover"</code>: the panel opens when the cursor is over the trigger
                        and closes when it leaves both the trigger and the panel.
                        A click on the trigger does nothing.
                    </p>
                    <div className="is-flex is-align-items-center" style={{ gap: "4rem", flexWrap: "wrap" }}>
                        <Popover trigger={PopoverTriggerType.Hover} width={280}>
                            <Popover.Trigger>
                                <button type="button" className="button is-link is-light">Hover to reveal the card</button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>
                                    The card is shown while the cursor is over the trigger or over
                                    the card itself — move the cursor onto it.
                                </p>
                            </Popover.Content>
                        </Popover>

                        <Popover trigger={PopoverTriggerType.Hover} width={320} openDelay={200} closeDelay={400}>
                            <Popover.Trigger>
                                <span className="icon is-large" style={{ fontSize: "2rem", cursor: "pointer" }}>👤</span>
                            </Popover.Trigger>
                            <Popover.Content>
                                <div className="is-flex is-align-items-center mb-2" style={{ gap: "0.75rem" }}>
                                    <span className="icon is-large" style={{ fontSize: "2rem" }}>👤</span>
                                    <div>
                                        <p className="is-size-6 has-text-weight-bold">Alice Johnson</p>
                                        <p className="is-size-7 has-text-grey">alice@example.com</p>
                                    </div>
                                </div>
                                <p className="is-size-7 mb-3">Role: Administrator. Last login: today.</p>
                                <div className="buttons">
                                    <button type="button" className="button is-small is-primary">Message</button>
                                    <button type="button" className="button is-small is-light">Profile</button>
                                </div>
                            </Popover.Content>
                        </Popover>
                    </div>
                </div>

                {/* Delays */}
                <div className="box">
                    <p className="subtitle is-5">Delays</p>
                    <p className="help mb-4">
                        <code>openDelay</code> and <code>closeDelay</code> work with <code>trigger="hover"</code> only.
                    </p>
                    <div className="is-flex" style={{ gap: "1rem", flexWrap: "wrap" }}>
                        <Popover trigger={PopoverTriggerType.Hover} openDelay={1000}>
                            <Popover.Trigger>
                                <button type="button" className="button is-info is-light">1000ms open delay</button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Opened after the cursor stayed on the trigger for 1000ms.</p>
                            </Popover.Content>
                        </Popover>

                        <Popover trigger={PopoverTriggerType.Hover} closeDelay={1000}>
                            <Popover.Trigger>
                                <button type="button" className="button is-info is-light">1000ms close delay</button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Stays for 1000ms after the cursor leaves it.</p>
                            </Popover.Content>
                        </Popover>
                    </div>
                </div>

                {/* Width */}
                <div className="box">
                    <p className="subtitle is-5">Width</p>
                    <p className="help mb-4">
                        <code>width</code>: a number is the width in pixels, a string is a CSS value.
                        Without it the panel is as wide as its content.
                    </p>
                    <div className="is-flex" style={{ gap: "1rem", flexWrap: "wrap" }}>
                        <Popover width={280}>
                            <Popover.Trigger>
                                <button type="button" className="button is-light">width={"{280}"}</button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Fixed width of 280 pixels: a long text wraps inside the panel instead of making it wider.</p>
                            </Popover.Content>
                        </Popover>

                        <Popover width="20rem">
                            <Popover.Trigger>
                                <button type="button" className="button is-light">width="20rem"</button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Fixed width of 20rem.</p>
                            </Popover.Content>
                        </Popover>

                        <Popover width={120}>
                            <Popover.Trigger>
                                <button type="button" className="button is-light">width={"{120}"}</button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Narrower than the minimal 160px of a panel without the prop.</p>
                            </Popover.Content>
                        </Popover>

                        <Popover>
                            <Popover.Trigger>
                                <button type="button" className="button is-light">default</button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Fixed width of 280 pixels: a long text wraps inside the panel instead of making it wider.</p>
                            </Popover.Content>
                        </Popover>
                    </div>
                </div>

                {/* ── DateRangePicker ──────────────────────────────────── */}
                <h1 className="title is-3 mt-6">DateRangePicker</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <p className="help mb-4">
                        Click once for start, click again for end.
                        Click the same day twice to pick a single day.
                        Hovering shows a live range preview.
                    </p>
                    <DateRangePicker value={range1} onChange={setRange1} />
                    {range1.start && range1.end && (
                        <p className="help mt-2">
                            {range1.start.toLocaleDateString()} → {range1.end.toLocaleDateString()}
                        </p>
                    )}
                </div>

                {/* Pre-filled */}
                <div className="box">
                    <p className="subtitle is-5">Pre-filled range</p>
                    <DateRangePicker value={range2} onChange={setRange2} />
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Color variants</p>
                    <p className="help mb-4">The <code>style</code> prop sets the accent color.</p>
                    <div className="is-flex" style={{ gap: "1rem", flexWrap: "wrap" }}>
                        {([
                            ElementColor.Primary,
                            ElementColor.Success,
                            ElementColor.Warning,
                            ElementColor.Danger,
                            ElementColor.Info,
                        ]).map(c => (
                            <DateRangePicker
                                key={c}
                                style={c}
                                value={{ start: undefined, end: undefined }}
                            />
                        ))}
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="is-flex" style={{ gap: "1rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                        {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map(s => (
                            <div key={s}>
                                <p className="help mb-1">{s}</p>
                                <DateRangePicker size={s} value={{ start: undefined, end: undefined }} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Custom label config */}
                <div className="box">
                    <p className="subtitle is-5">Custom labelConfig</p>
                    <DateRangePicker
                        value={range3}
                        onChange={setRange3}
                        labelConfig={{
                            placeholder: "Выберите период",
                            separator: " — ",
                            pendingSuffix: "...",
                            clearAriaLabel: "ОчиÑтить",
                        }}
                    />
                </div>

                {/* Min/Max date */}
                <div className="box">
                    <p className="subtitle is-5">minDate / maxDate</p>
                    <p className="help mb-4">Restricted to ±7 days from today.</p>
                    <DateRangePicker
                        value={{ start: undefined, end: undefined }}
                        minDate={new Date(Date.now() - 7 * 86400000)}
                        maxDate={new Date(Date.now() + 7 * 86400000)}
                    />
                </div>
            </div>
        </section>
    );
};

export default PopoverAndDateRangePickerExamples;
