import { FC, useState } from "react";

import DateRangePicker from "@bodynarf/react.components/components/dateRangePicker";
import { DateRange, ElementColor, ElementSize } from "@bodynarf/react.components";

const DateRangePickerExamples: FC = () => {
    const [range1, setRange1] = useState<DateRange>({ start: undefined, end: undefined });
    const [range2, setRange2] = useState<DateRange>({ start: new Date(2026, 3, 5), end: new Date(2026, 3, 18) });
    const [range3, setRange3] = useState<DateRange>({ start: undefined, end: undefined });
    const [range4, setRange4] = useState<DateRange>({ start: undefined, end: undefined });
    const [range5, setRange5] = useState<DateRange>({ start: undefined, end: undefined });
    const [range6, setRange6] = useState<DateRange>({ start: undefined, end: undefined });
    const [range7, setRange7] = useState<DateRange>({ start: undefined, end: undefined });
    // The range is counted once: the initializer runs at the first render only
    const [today] = useState(() => Date.now());

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">DateRangePicker</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <p className="help mb-4">
                        Click once for start, click again for end. Click the same day twice to pick a single day. Hovering shows a live
                        range preview.
                    </p>
                    <DateRangePicker value={range1} onChange={setRange1} />
                    {range1.start && range1.end ? (
                        <p className="help mt-2">
                            {range1.start.toLocaleDateString()} → {range1.end.toLocaleDateString()}
                        </p>
                    ) : null}
                </div>

                {/* Pre-filled */}
                <div className="box">
                    <p className="subtitle is-5">Pre-filled range</p>
                    <DateRangePicker value={range2} onChange={setRange2} />
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Color variants</p>
                    <p className="help mb-4">
                        The <code>style</code> prop sets the accent color.
                    </p>
                    <div className="is-flex" style={{ gap: "1rem", flexWrap: "wrap" }}>
                        {[ElementColor.Primary, ElementColor.Success, ElementColor.Warning, ElementColor.Danger, ElementColor.Info].map(
                            (c) => (
                                <DateRangePicker key={c} style={c} value={{ start: undefined, end: undefined }} />
                            )
                        )}
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="is-flex" style={{ gap: "1rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                        {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map((s) => (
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
                            clearAriaLabel: "Очистить"
                        }}
                    />
                </div>

                {/* Min/Max date */}
                <div className="box">
                    <p className="subtitle is-5">minDate / maxDate</p>
                    <p className="help mb-4">Restricted to ±7 days from today.</p>
                    <DateRangePicker
                        value={{ start: undefined, end: undefined }}
                        minDate={new Date(today - 7 * 86400000)}
                        maxDate={new Date(today + 7 * 86400000)}
                    />
                </div>

                {/* Keyboard and labels */}
                <div className="box">
                    <p className="subtitle is-5">Keyboard and labels</p>
                    <p className="help mb-4">
                        The label is a button: <kbd>Tab</kbd> to it, <kbd>Enter</kbd> or <kbd>Space</kbd> opens the calendar and moves the
                        focus into it. The button carries <code>aria-expanded</code> and, while the calendar is open,{" "}
                        <code>aria-controls</code>. <kbd>Esc</kbd> closes the calendar and returns the focus to the label; <kbd>Tab</kbd>{" "}
                        past the last control of the calendar closes it and moves the focus on from the label. The month and the year in the
                        header of the calendar open their own pickers, as on the Calendar page.
                    </p>
                    <DateRangePicker value={range4} onChange={setRange4} />
                    <p className="help mt-4 mb-2">
                        The clear (×) button stands outside the trigger, so pressing it does not open the calendar. Its accessible name
                        comes from <code>labelConfig.clearAriaLabel</code>; without it the name is &quot;Clear range&quot;.
                    </p>
                    <DateRangePicker value={range5} onChange={setRange5} labelConfig={{ clearAriaLabel: "Remove the dates" }} />
                </div>

                {/* Calendar always visible */}
                <div className="box">
                    <p className="subtitle is-5">Calendar always visible</p>
                    <p className="help mb-4">
                        <code>{"asPopover={false}"}</code> renders the calendar below the label for good, without the popover; the label is
                        plain text then and the clear (×) button stays next to it.
                    </p>
                    <DateRangePicker asPopover={false} value={range6} onChange={setRange6} />
                </div>

                {/* Disabled, form field */}
                <div className="box">
                    <p className="subtitle is-5">Disabled, form field</p>
                    <p className="help mb-4">
                        <code>disabled</code> locks the label and the calendar and hides the clear (×) button. With
                        <code>name</code> the range goes with the form from two hidden inputs,
                        <code>name-start</code> and <code>name-end</code>; <code>onBlur</code> fires when the focus leaves the component.
                        When <code>value</code> is cleared from outside, the next click starts a new range.
                    </p>
                    <div className="is-flex" style={{ gap: "1.5rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                        <DateRangePicker name="vacation" value={range7} onChange={setRange7} />
                        <DateRangePicker disabled value={{ start: new Date(2026, 3, 5), end: new Date(2026, 3, 9) }} />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DateRangePickerExamples;
