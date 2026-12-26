import { FC, useState } from "react";

import TimePicker from "@bodynarf/react.components/components/primitives/timePicker";
import { LabelConfiguration, TimeValue } from "@bodynarf/react.components";

const LABEL = (caption: string): LabelConfiguration => ({ caption });

const TimePickerExamples: FC = () => {
    const [timeVal, setTimeVal] = useState<TimeValue | undefined>();
    const [controlledTime, setControlledTime] = useState<TimeValue | undefined>({ hours: 14, minutes: 30 });

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">TimePicker</h1>

                <div className="box">
                    <p className="subtitle is-5">Time Picker</p>
                    <TimePicker label={LABEL("Time:")} onValueChange={setTimeVal} />
                    <p className="help mt-1">
                        Selected:{" "}
                        <strong>
                            {timeVal ? `${String(timeVal.hours).padStart(2, "0")}:${String(timeVal.minutes).padStart(2, "0")}` : "(none)"}
                        </strong>
                    </p>

                    <hr />
                    <div className="columns">
                        <div className="column is-4">
                            <TimePicker label={LABEL("With seconds")} showSeconds onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <TimePicker label={LABEL("Disabled")} disabled onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <TimePicker label={LABEL("Rounded")} rounded onValueChange={() => {}} />
                        </div>
                    </div>

                    <hr />
                    <p className="subtitle is-6">Picker variant (popover columns)</p>
                    <div className="columns">
                        <div className="column is-4">
                            <TimePicker label={LABEL("Picker")} variant="picker" onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <TimePicker
                                label={LABEL("Picker 12h + seconds")}
                                variant="picker"
                                use12Hours
                                showSeconds
                                columnLabels={{ period: "Before noon / after noon" }}
                                onValueChange={() => {}}
                            />
                            <p className="help mt-1">
                                The names of the columns come from <code>columnLabels</code>.
                            </p>
                        </div>
                        <div className="column is-4">
                            <TimePicker
                                label={LABEL("Picker clearable")}

                                variant="picker"
                                clearable
                                defaultValue={{ hours: 9, minutes: 15 }}
                                onValueChange={() => {}}
                            />
                        </div>
                    </div>

                    <hr />
                    <p className="subtitle is-6">12-hour, clearable &amp; controlled</p>
                    <div className="columns">
                        <div className="column is-4">
                            <TimePicker label={LABEL("12-hour (AM/PM)")} use12Hours onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <TimePicker
                                label={LABEL("12h + seconds")}
                                use12Hours
                                showSeconds
                                periodToggleLabel="Before noon / after noon"
                                onValueChange={() => {}}
                            />
                            <p className="help mt-1">
                                The AM/PM button is named by <code>periodToggleLabel</code>.
                            </p>
                        </div>
                        <div className="column is-4">
                            <TimePicker
                                label={LABEL("Clearable")}
                                defaultValue={{ hours: 9, minutes: 15 }}
                                clearable
                                onValueChange={() => {}}
                            />
                        </div>
                    </div>
                    <div className="columns">
                        <div className="column is-4">
                            <TimePicker label={LABEL("Controlled")} value={controlledTime} onValueChange={setControlledTime} />
                            <p className="help mt-1">
                                Value:{" "}
                                {controlledTime
                                    ? `${String(controlledTime.hours).padStart(2, "0")}:${String(controlledTime.minutes).padStart(2, "0")}`
                                    : "—"}
                            </p>
                        </div>
                        <div className="column is-4">
                            <button
                                type="button"
                                className="button is-small is-light"
                                onClick={() => setControlledTime({ hours: 18, minutes: 45 })}
                            >
                                Set 18:45
                            </button>
                        </div>
                    </div>
                </div>

                {/* Time limits */}
                <div className="box">
                    <p className="subtitle is-5">TimePicker limits</p>
                    <p className="help mb-4">
                        With <code>min=&quot;09:30&quot;</code> and <code>max=&quot;17:15&quot;</code> the hour
                        <code>09</code> stays enabled in the picker: picking it gives <code>09:30</code>, and
                        <code>17</code> gives <code>17:15</code>. The AM/PM button of the 12-hour field does not switch to a time outside
                        the limits.
                    </p>
                    <div className="columns">
                        <div className="column is-4">
                            <TimePicker label={LABEL("Picker")} variant="picker" min="09:30" max="17:15" onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <TimePicker
                                label={LABEL("12-hour (AM/PM)")}
                                use12Hours
                                min="09:30"
                                max="12:00"
                                defaultValue={{ hours: 10, minutes: 0 }}
                                onValueChange={() => {}}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default TimePickerExamples;
