import { FC, FormEvent, useRef, useState } from "react";

import DateInput from "@bodynarf/react.components/components/primitives/dateInput";
import { ElementColor, ElementSize, LabelConfiguration, ValidationState, ValidationStatus } from "@bodynarf/react.components";

const LABEL: LabelConfiguration = { caption: "Select date:", horizontal: false };
const H_LABEL: LabelConfiguration = { caption: "Date:", horizontal: true };

const INVALID: ValidationState = {
    status: ValidationStatus.Invalid,
    messages: ["The date must be between Jan 1 and Dec 31, 2025"],
};

const MIN_DATE = new Date(2025, 0, 1);
const MAX_DATE = new Date(2025, 11, 31);

const DateInputExamples: FC = () => {
    const [value1, setValue1] = useState<Date | undefined>();
    const [value2, setValue2] = useState<Date | undefined>(new Date(2025, 0, 15));
    const [value3, setValue3] = useState<Date | undefined>();
    const [value4, setValue4] = useState<Date | undefined>();
    const [value5, setValue5] = useState<Date | undefined>();
    const [value6, setValue6] = useState<Date | undefined>();
    const [value7, setValue7] = useState<Date | undefined>();
    const [value8, setValue8] = useState<Date | undefined>();
    const [controlledDate, setControlledDate] = useState<Date | undefined>(new Date(2025, 4, 9));
    const [submittedDate, setSubmittedDate] = useState("");
    const dateRef = useRef<HTMLInputElement>(null);

    const onDateSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        setSubmittedDate(String(new FormData(event.currentTarget).get("birthday") ?? ""));
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">DateInput</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <p className="help mb-2">Click to open calendar, or type date manually.</p>
                    <DateInput
                        defaultValue={value1}
                        onValueChange={setValue1}
                    />
                    <p className="help mt-2">Value: <strong>{value1?.toLocaleDateString() ?? "none"}</strong></p>
                </div>

                {/* Pre-filled */}
                <div className="box">
                    <p className="subtitle is-5">Pre-filled Value</p>
                    <DateInput
                        defaultValue={value2}
                        onValueChange={setValue2}
                    />
                    <p className="help mt-2">Value: <strong>{value2?.toLocaleDateString() ?? "none"}</strong></p>
                </div>

                {/* With label */}
                <div className="box">
                    <p className="subtitle is-5">With Label</p>
                    <DateInput
                        label={LABEL}
                        defaultValue={value3}
                        onValueChange={setValue3}
                    />
                </div>

                {/* Horizontal label */}
                <div className="box">
                    <p className="subtitle is-5">Horizontal Label</p>
                    <DateInput
                        label={H_LABEL}
                        defaultValue={value4}
                        onValueChange={setValue4}
                    />
                </div>

                {/* Custom format */}
                <div className="box">
                    <p className="subtitle is-5">Custom Format (MM/dd/yyyy)</p>
                    <DateInput
                        format="MM/dd/yyyy"
                        defaultValue={value5}
                        onValueChange={setValue5}
                    />
                    <p className="help mt-2">Value: <strong>{value5?.toLocaleDateString() ?? "none"}</strong></p>
                </div>

                {/* Min / Max */}
                <div className="box">
                    <p className="subtitle is-5">Min / Max Date</p>
                    <p className="help mb-2">Range: Jan 1, 2025 – Dec 31, 2025</p>
                    <DateInput
                        minDate={new Date(2025, 0, 1)}
                        maxDate={new Date(2025, 11, 31)}
                        defaultValue={value6}
                        onValueChange={setValue6}
                    />
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="mb-3">
                        <p className="help mb-1">Small</p>
                        <DateInput size={ElementSize.Small} />
                    </div>
                    <div className="mb-3">
                        <p className="help mb-1">Normal</p>
                        <DateInput size={ElementSize.Normal} />
                    </div>
                    <div className="mb-3">
                        <p className="help mb-1">Medium</p>
                        <DateInput size={ElementSize.Medium} />
                    </div>
                    <div className="mb-3">
                        <p className="help mb-1">Large</p>
                        <DateInput size={ElementSize.Large} />
                    </div>
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Colors</p>
                    <div className="mb-3">
                        <DateInput style={ElementColor.Primary} defaultValue={value7} onValueChange={setValue7} />
                    </div>
                    <div className="mb-3">
                        <DateInput style={ElementColor.Info} />
                    </div>
                    <div className="mb-3">
                        <DateInput style={ElementColor.Success} />
                    </div>
                    <div className="mb-3">
                        <DateInput style={ElementColor.Warning} />
                    </div>
                    <div className="mb-3">
                        <DateInput style={ElementColor.Danger} />
                    </div>
                </div>

                {/* Rounded */}
                <div className="box">
                    <p className="subtitle is-5">Rounded</p>
                    <DateInput rounded defaultValue={value8} onValueChange={setValue8} />
                </div>

                {/* Disabled & Readonly */}
                <div className="box">
                    <p className="subtitle is-5">Disabled & Readonly</p>
                    <div className="mb-3">
                        <p className="help mb-1">Disabled</p>
                        <DateInput disabled defaultValue={new Date()} />
                    </div>
                    <div className="mb-3">
                        <p className="help mb-1">Readonly</p>
                        <DateInput readonly defaultValue={new Date()} />
                    </div>
                </div>

                {/* Controlled value */}
                <div className="box">
                    <p className="subtitle is-5">Controlled value</p>
                    <p className="help mb-4">
                        While the <code>value</code> prop is passed, even as <code>undefined</code>, the field is
                        controlled: the shown date follows it and changes only when it does; edits are reported
                        through <code>onValueChange</code>. Set it from outside with the buttons.
                    </p>
                    <DateInput
                        value={controlledDate}
                        onValueChange={setControlledDate}
                    />
                    <div className="buttons mt-2">
                        <button type="button" className="button is-small" onClick={() => setControlledDate(new Date())}>
                            Today
                        </button>
                        <button type="button" className="button is-small" onClick={() => setControlledDate(new Date(2025, 4, 9))}>
                            May 9, 2025
                        </button>
                        <button type="button" className="button is-small" onClick={() => setControlledDate(undefined)}>
                            Clear
                        </button>
                    </div>
                    <p className="help mt-2">Value: <strong>{controlledDate?.toLocaleDateString() ?? "none"}</strong></p>
                </div>

                {/* Keyboard */}
                <div className="box">
                    <p className="subtitle is-5">Keyboard</p>
                    <p className="help mb-4">
                        <kbd>&#8595;</kbd> in the field opens the calendar and moves the focus into it, onto a day
                        cell. <kbd>Esc</kbd> in the calendar closes it and returns the focus to the field;
                        <kbd>Esc</kbd> in the field closes it too. A day can also be typed: a date that is
                        incomplete or outside <code>minDate</code> / <code>maxDate</code> is replaced with the last
                        accepted one when the field loses focus.
                    </p>
                    <DateInput
                        defaultValue={new Date(2025, 4, 9)}
                        calendarConfig={{ monthPickerLabel: "Choose month", yearPickerLabel: "Choose year" }}
                    />
                    <p className="help mt-2">
                        The calendar takes its labels through <code>calendarConfig</code>: the accessible names of
                        the month and the year lists (<code>monthPickerLabel</code>, <code>yearPickerLabel</code>)
                        and of the header arrows (<code>prevLabel</code>, <code>nextLabel</code>). The month and the
                        year in its header are buttons that open their own lists, as on the Calendar page.
                    </p>
                </div>

                {/* Field attributes, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Field attributes, hint and validation</p>
                    <p className="help mb-4">
                        <code>id</code> ties the label, the hint and the validation message to the field,
                        <code>name</code> defaults to it and <code>ref</code> points at the <code>input</code>. The
                        form receives the text of the field. <code>required</code> blocks the submit while the field
                        is empty, <code>autoComplete</code> is <code>off</code> unless it is set, and
                        <code>inputMode</code> is <code>numeric</code> by default. The hint is read through
                        <code>aria-describedby</code>; validation messages replace it, and the <code>Invalid</code>
                        status adds <code>aria-invalid</code>.
                    </p>
                    <form onSubmit={onDateSubmit}>
                        <DateInput
                            ref={dateRef}
                            label={LABEL}
                            id="demo-date-input"
                            name="birthday"
                            required
                            autoComplete="bday"
                            minDate={MIN_DATE}
                            maxDate={MAX_DATE}
                            hint={{ content: "From Jan 1, 2025 to Dec 31, 2025" }}
                        />
                        <div className="buttons mt-2">
                            <button type="submit" className="button is-small is-primary">Submit</button>
                            <button type="button" className="button is-small" onClick={() => dateRef.current?.focus()}>
                                Focus the field
                            </button>
                        </div>
                    </form>
                    <p className="help mt-2">
                        Submitted <code>birthday</code>: <strong>{submittedDate || "(empty)"}</strong>
                    </p>
                    <div className="columns mt-1">
                        <div className="column is-6">
                            <DateInput
                                validationState={INVALID}
                                minDate={MIN_DATE}
                                maxDate={MAX_DATE}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DateInputExamples;
