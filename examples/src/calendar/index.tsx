import { FC, useState } from "react";

import Calendar, { CalendarProps } from "@bodynarf/react.components/components/calendar";
import { ElementColor, ElementSize } from "@bodynarf/react.components";


/**
 * Wrapper that owns the selected-date state so each demo is independently interactive.
 */
const CalendarDemo: FC<{
    initialValue?: Date;
    showValue?: boolean;
} & Omit<CalendarProps, "value" | "onChange">> = ({ initialValue, showValue = false, ...rest }) => {
    const [value, setValue] = useState<Date | undefined>(initialValue);

    const fmt = new Intl.DateTimeFormat(rest.locale ?? "en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <div style={{ display: "inline-flex", flexDirection: "column", gap: "0.5rem" }}>
            <Calendar

              {...rest}

              value={value}
              onChange={setValue}
            
            />
            {showValue ? <p className="has-text-grey is-size-7">
                    Selected: 
{' '}
{value ? fmt.format(value) : "—"}
                         </p> : null}
        </div>
    );
};

const APRIL_10 = new Date(2026, 3, 10);

const TODAY = new Date();

const addDays = (date: Date, days: number): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Counts the `onChange` calls made by clicks on the already selected day */
const SameDayClicks: FC<{ allowSameDaySelect?: boolean }> = ({ allowSameDaySelect }) => {
    const [calls, setCalls] = useState(0);

    return (
        <div style={{ display: "inline-flex", flexDirection: "column", gap: "0.5rem" }}>
            <Calendar
                allowSameDaySelect={allowSameDaySelect}
                value={APRIL_10}
                onChange={date => {
                    if (date?.toDateString() === APRIL_10.toDateString()) {
                        setCalls(count => count + 1);
                    }
                }}
            />
            <p className="has-text-grey is-size-7">
                Clicks on April 10: {calls}
            </p>
        </div>
    );
};

/** All Calendar component variations */
const CalendarExamples: FC = () => {
    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">
Calendar
                </h1>

                {/* ── Basic ─────────────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Basic
                    </p>
                    <p className="help mb-4">
No initial value, default options.
                    </p>
                    <CalendarDemo />
                </div>

                {/* ── Controlled with onChange ───────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Controlled (with onChange)
                    </p>
                    <p className="help mb-4">
Selected date displayed below the calendar.
                    </p>
                    <CalendarDemo
                        
                      showValue
                      initialValue={new Date(2026, 3, 10)}
                    
                    />
                </div>

                {/* ── Pre-selected value ────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Pre-selected date
                    </p>
                    <p className="help mb-4">
Opens with April 10, 2026 highlighted.
                    </p>
                    <CalendarDemo initialValue={new Date(2026, 3, 10)} />
                </div>

                {/* ── Select the selected day again ───────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Select the selected day again
                    </p>
                    <p className="help mb-4">
                        A click on the selected day is ignored by default.
                        With <code>allowSameDaySelect</code> it calls <code>onChange</code> again.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Default
                            </p>
                            <SameDayClicks />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
allowSameDaySelect
                            </p>
                            <SameDayClicks allowSameDaySelect />
                        </div>
                    </div>
                </div>

                {/* ── Locale ────────────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Locale
                    </p>
                    <p className="help mb-4">
                        Month names and weekday labels are localised via the 
{' '}
<code>
locale
</code>
{' '}
prop.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
en-US (default)
                            </p>
                            <CalendarDemo
locale="en-US"
initialValue={new Date(2026, 3, 10)}
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
ru-RU
                            </p>
                            <CalendarDemo

                              showValue
                              locale="ru-RU"
                              initialValue={new Date(2026, 3, 10)}
                            
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
de-DE
                            </p>
                            <CalendarDemo
locale="de-DE"
initialValue={new Date(2026, 3, 10)}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Sizes ─────────────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Sizes
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                        {([
                            [ElementSize.Small, "Small"],
                            [ElementSize.Normal, "Normal (default)"],
                            [ElementSize.Medium, "Medium"],
                            [ElementSize.Large, "Large"],
                        ] as const).map(([size, label]) => (
                            <div key={size}>
                                <p className="is-size-7 has-text-grey mb-2">
{label}
                                </p>
                                <CalendarDemo
                                    size={size}
                                    initialValue={new Date(2026, 3, 10)}
                                    todayButtonConfig={{ caption: "Today" }}
                                    clearButtonConfig={{ caption: "Clear" }}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Colors ────────────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Colors
                    </p>
                    <p className="help mb-4">
Standard Bulma palette via the
<code>
style
</code>
{' '}
prop.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                        {([
                            [ElementColor.Primary, "Primary"],
                            [ElementColor.Link, "Link"],
                            [ElementColor.Info, "Info"],
                            [ElementColor.Success, "Success"],
                            [ElementColor.Warning, "Warning"],
                            [ElementColor.Danger, "Danger"],
                        ] as const).map(([color, label]) => (
                            <div key={color}>
                                <p className="is-size-7 has-text-grey mb-2">
{label}
                                </p>
                                <CalendarDemo
style={color}
initialValue={new Date(2026, 3, 10)}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Today button ──────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Today button
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Default label ("Today")
                            </p>
                            <CalendarDemo todayButtonConfig={{ caption: "Today" }} />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Custom label
                            </p>
                            <CalendarDemo todayButtonConfig={{ caption: "Go to today" }} />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Russian label
                            </p>
                            <CalendarDemo
                                locale="ru-RU"
                                todayButtonConfig={{ caption: "Сегодня" }}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Clearable ─────────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Clearable
                    </p>
                    <p className="help mb-4">
                        The Clear button appears in the footer when a date is selected.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Clear only
                            </p>
                            <CalendarDemo
                                
                              showValue
                              initialValue={new Date(2026, 3, 10)}
                              clearButtonConfig={{ caption: "Clear" }}
                            
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Clear + Today
                            </p>
                            <CalendarDemo
                                
                              showValue
                              initialValue={new Date(2026, 3, 10)}
                              clearButtonConfig={{ caption: "Clear" }}
                              todayButtonConfig={{ caption: "Today" }}
                            
                            />
                        </div>
                    </div>
                </div>

                {/* ── Min / Max date ────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Min / Max date
                    </p>
                    <p className="help mb-4">
                        Selectable range restricted to April 5–20, 2026.
                    </p>
                    <CalendarDemo
                        
                      showValue
                      minDate={new Date(2026, 3, 5)}
                      maxDate={new Date(2026, 3, 20)}
                      initialValue={new Date(2026, 3, 10)}
                      todayButtonConfig={{ caption: "Today" }}
                    
                    />
                </div>

                {/* ── Initial view ──────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Initial view
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
initialView="month"
                            </p>
                            <CalendarDemo initialView="month" />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
initialView="year"
                            </p>
                            <CalendarDemo initialView="year" />
                        </div>
                    </div>
                </div>

                {/* ── Nav buttons disabled at boundary ─────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Navigation locked at min / max boundary
                    </p>
                    <p className="help mb-4">
                        The prev / next arrows are disabled when scrolling further would go
                        outside the allowed date range.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                minDate = Apr 1 — prev arrow disabled in April
                            </p>
                            <CalendarDemo
                                
                              showValue
                              minDate={new Date(2026, 3, 1)}
                              initialValue={new Date(2026, 3, 10)}
                            
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                maxDate = Apr 30 — next arrow disabled in April
                            </p>
                            <CalendarDemo
                                
                              showValue
                              maxDate={new Date(2026, 3, 30)}
                              initialValue={new Date(2026, 3, 10)}
                            
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                Both: Apr 5–20, both arrows disabled
                            </p>
                            <CalendarDemo
                                
                              showValue
                              minDate={new Date(2026, 3, 5)}
                              maxDate={new Date(2026, 3, 20)}
                              initialValue={new Date(2026, 3, 10)}
                            
                            />
                        </div>
                    </div>
                </div>

                {/* ── Today button hidden when out of range ─────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Today button hidden when today is out of range
                    </p>
                    <p className="help mb-4">
                        The Today button is not rendered at all when today falls outside
                        the allowed 
{' '}
<code>
minDate
</code>
{' '}
/ 
{' '}
<code>
maxDate
</code>
{' '}
range.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                Today visible — range includes today (ten days back and forward)
                            </p>
                            <CalendarDemo
                                minDate={addDays(TODAY, -10)}
                                maxDate={addDays(TODAY, 10)}
                                todayButtonConfig={{ caption: "Today" }}
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                Today hidden — range is in the past (10 to 40 days back)
                            </p>
                            <CalendarDemo

                              minDate={addDays(TODAY, -40)}
                              maxDate={addDays(TODAY, -10)}
                              initialValue={addDays(TODAY, -20)}
                              todayButtonConfig={{ caption: "Today" }}

                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                Today hidden — range is in the future (in 10 to 40 days)
                            </p>
                            <CalendarDemo

                              minDate={addDays(TODAY, 10)}
                              maxDate={addDays(TODAY, 40)}
                              initialValue={addDays(TODAY, 20)}
                              todayButtonConfig={{ caption: "Today" }}

                            />
                        </div>
                    </div>
                </div>

                {/* ── Pre-selected value out of range ───────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Pre-selected value outside allowed range
                    </p>
                    <p className="help mb-4">
                        When 
{' '}
<code>
value
</code>
{' '}
falls outside 
{' '}
<code>
minDate
</code>
{' '}
/ 
{' '}
<code>
maxDate
</code>
,
                        it is cleared on mount and a 
{' '}
<code>
console.error
</code>
{' '}
is logged.
                        Open DevTools console to see the message.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                value = Apr 1 (before minDate Apr 5) → cleared
                            </p>
                            <CalendarDemo
                                
                              showValue
                              minDate={new Date(2026, 3, 5)}
                              maxDate={new Date(2026, 3, 20)}
                              initialValue={new Date(2026, 3, 1)}
                            
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                value = Apr 25 (after maxDate Apr 20) → cleared
                            </p>
                            <CalendarDemo
                                
                              showValue
                              minDate={new Date(2026, 3, 5)}
                              maxDate={new Date(2026, 3, 20)}
                              initialValue={new Date(2026, 3, 25)}
                            
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
                                value = Apr 10 (within Apr 5–20) → kept
                            </p>
                            <CalendarDemo
                                
                              showValue
                              minDate={new Date(2026, 3, 5)}
                              maxDate={new Date(2026, 3, 20)}
                              initialValue={new Date(2026, 3, 10)}
                            
                            />
                        </div>
                    </div>
                </div>

                {/* ── Keyboard: month and year pickers ─────────────── */}
                <div className="box">
                    <p className="subtitle is-5">
Keyboard: month and year pickers
                    </p>
                    <p className="help mb-4">
                        The month and the year in the header are buttons: <kbd>Enter</kbd> or <kbd>Space</kbd> opens
                        the picker and moves the focus into it. A picker is a listbox with a single Tab stop:
                        <kbd>&#8592;</kbd> / <kbd>&#8594;</kbd> move along the row, <kbd>&#8593;</kbd> /
                        <kbd>&#8595;</kbd> by a row of three, <kbd>Home</kbd> / <kbd>End</kbd> to the first or the
                        last option; <kbd>Enter</kbd> or <kbd>Space</kbd> picks the focused one. A picked year opens
                        the month picker with the focus in it, a picked month — the days. <kbd>Esc</kbd> closes one
                        level and returns the focus to the caption of the view that opens: the year picker gives way
                        to the month one, that one — to the days.
                    </p>
                    <p className="help mb-4">
                        The days are buttons of a grid (<code>role="grid"</code>, a single Tab stop): the selected one
                        is marked with <code>aria-selected</code>, today with <code>aria-current</code>.
                        <kbd>&#8592;</kbd> / <kbd>&#8594;</kbd> move by a day, <kbd>&#8593;</kbd> /
                        <kbd>&#8595;</kbd> by a week, <kbd>Enter</kbd> or <kbd>Space</kbd> picks the focused day.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Default labels
                            </p>
                            <CalendarDemo initialValue={APRIL_10} />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Custom labels
                            </p>
                            <CalendarDemo

                              showValue
                              initialValue={APRIL_10}
                              prevLabel="Earlier month"
                              nextLabel="Later month"
                              monthPickerLabel="Choose the month"
                              yearPickerLabel="Choose the year"

                            />
                            <p className="is-size-7 has-text-grey">
                                <code>prevLabel</code> / <code>nextLabel</code> name the header arrows,
                                <code>monthPickerLabel</code> / <code>yearPickerLabel</code> — the lists they open.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── First day of week, disabled, form field ─────── */}
                <div className="box">
                    <p className="subtitle is-5">
First day of week, disabled, form field
                    </p>
                    <p className="help mb-4">
                        <code>firstDayOfWeek</code> is <code>1</code> (Monday) by default, <code>0</code> starts the
                        week on Sunday. <code>disabled</code> locks every button of the calendar. With
                        <code>name</code> the selected date goes with the form from a hidden input as
                        <code>yyyy-MM-dd</code>; <code>onBlur</code> fires when the focus leaves the calendar.
                    </p>
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Week from Sunday
                            </p>
                            <CalendarDemo
                                firstDayOfWeek={0}
                                initialValue={APRIL_10}
                                showValue
                            />
                        </div>
                        <div>
                            <p className="is-size-7 has-text-grey mb-2">
Disabled
                            </p>
                            <CalendarDemo
                                disabled
                                initialValue={APRIL_10}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CalendarExamples;
