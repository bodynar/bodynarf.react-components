import { FC, FormEvent, useState } from "react";

import Checkbox from "@bodynarf/react.components/components/primitives/checkbox";
import { ElementColor, ElementSize, LabelConfiguration, ValidationState, ValidationStatus } from "@bodynarf/react.components";

const LABEL = (caption: string, horizontal = false): LabelConfiguration => ({ caption, horizontal });

const COLORS = [
    ElementColor.Default,
    ElementColor.Primary,
    ElementColor.Info,
    ElementColor.Success,
    ElementColor.Warning,
    ElementColor.Danger
];
const SIZES = [ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large];

const VALID: ValidationState = { status: ValidationStatus.Valid, messages: ["Looks good!"] };
const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["This field is required"] };

const CheckboxExamples: FC = () => {
    const [checkVal, setCheckVal] = useState(false);
    const [submittedTerms, setSubmittedTerms] = useState("");

    // The form has one field: the line under it shows what the browser submitted under its name
    const onTermsSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setSubmittedTerms(String(new FormData(event.currentTarget).get("terms") ?? ""));
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Checkbox</h1>

                <div className="box">
                    <p className="subtitle is-5">Checkbox</p>
                    <Checkbox label={{ caption: "I agree to the terms" }} defaultValue={checkVal} onValueChange={setCheckVal} />
                    <p className="help mt-1">
                        Checked: <strong>{String(checkVal)}</strong>
                    </p>

                    <hr />
                    <div className="is-flex is-flex-wrap-wrap" style={{ gap: "12px", marginTop: "8px" }}>
                        {COLORS.map((c) => (
                            <Checkbox
                                key={c}
                                label={{ caption: c }}
                                style={c}
                                defaultValue={c === ElementColor.Primary}
                                onValueChange={() => {}}
                            />
                        ))}
                    </div>

                    <hr />
                    <p className="help mb-2">Modifiers:</p>
                    <div className="is-flex" style={{ gap: "16px" }}>
                        <Checkbox label={{ caption: "Disabled" }} disabled onValueChange={() => {}} />
                        <Checkbox label={{ caption: "Rounded" }} rounded onValueChange={() => {}} />
                        <Checkbox
                            label={{ caption: "With background" }}
                            style={ElementColor.Primary}
                            hasBackgroundColor
                            onValueChange={() => {}}
                        />
                        <Checkbox
                            label={{ caption: "Fixed background" }}
                            style={ElementColor.Info}
                            hasBackgroundColor
                            fixBackgroundColor
                            onValueChange={() => {}}
                        />
                        <Checkbox label={{ caption: "Indeterminate" }} indeterminate onValueChange={() => {}} />
                    </div>

                    <hr />
                    <p className="help mb-2">All sizes — the box grows together with the caption:</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "24px" }}>
                        {SIZES.map((s) => (
                            <Checkbox key={s} label={{ caption: s }} size={s} defaultValue onValueChange={() => {}} />
                        ))}
                    </div>

                    <hr />
                    <p className="help mb-2">Without a caption, without a border and as a block:</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "16px" }}>
                        <Checkbox title="Without a caption" defaultValue onValueChange={() => {}} />
                        <Checkbox label={{ caption: "Without border" }} withoutBorder defaultValue onValueChange={() => {}} />
                    </div>
                    <Checkbox label={{ caption: "Block: the caption takes the whole width" }} block defaultValue onValueChange={() => {}} />
                    <p className="help">
                        Without a caption the box takes no room around it, as in a table cell. Its accessible name comes from{" "}
                        <code>title</code> or <code>ariaLabel</code>
                    </p>

                    <hr />
                    <p className="help mb-2">With a form label:</p>
                    <Checkbox label={LABEL("Form label:", true)} isFormLabel defaultValue onValueChange={() => {}} />
                </div>

                {/* Checkbox: required, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Checkbox: required, hint and validation</p>

                    <p className="help mb-2">Required in a native form, with a hint:</p>
                    <form onSubmit={onTermsSubmit}>
                        <Checkbox
                            id="demo-terms"
                            name="terms"
                            label={{ caption: "I accept the terms" }}
                            required
                            hint={{ content: "The consent can be withdrawn at any time" }}
                        />
                        <button type="submit" className="button is-small is-primary">
                            Submit
                        </button>
                    </form>
                    <p className="help mt-1">
                        Submitted <code>terms</code>: <strong>{submittedTerms || "(not submitted)"}</strong>
                    </p>
                    <p className="help">
                        With the box unchecked the browser blocks the submit; a checked box submits <code>on</code>. The hint is linked to
                        the input with <code>aria-describedby</code>
                    </p>

                    <hr />
                    <p className="help mb-2">Validation states:</p>
                    <div className="is-flex" style={{ gap: "16px" }}>
                        <Checkbox label={{ caption: "Valid" }} defaultValue validationState={VALID} onValueChange={() => {}} />
                        <Checkbox label={{ caption: "Invalid" }} defaultValue validationState={INVALID} onValueChange={() => {}} />
                    </div>
                    <p className="help">
                        The checkmark takes the state color; an invalid state is reported through <code>aria-invalid</code>. A hint or a
                        message stands under the box, as under any other field
                    </p>
                </div>
            </div>
        </section>
    );
};

export default CheckboxExamples;
