import { FC, FormEvent, useRef, useState } from "react";

import Text from "@bodynarf/react.components/components/primitives/text";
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

const TextExamples: FC = () => {
    const [textVal, setTextVal] = useState("");
    const [controlledTextVal, setControlledTextVal] = useState("Editable text");
    const [submittedEmail, setSubmittedEmail] = useState("");
    const emailRef = useRef<HTMLInputElement>(null);

    const onEmailSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setSubmittedEmail(String(new FormData(event.currentTarget).get("email") ?? ""));
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Text</h1>

                <div className="box">
                    <p className="subtitle is-5">Text</p>
                    <Text label={LABEL("Name:")} placeholder="Enter your name..." onValueChange={setTextVal} />
                    <p className="help mt-1">
                        Value: <strong>{textVal || "(empty)"}</strong>
                    </p>

                    <hr />
                    <p className="help mb-2">
                        Controlled value (<code>value</code> prop — driven by state):
                    </p>
                    <Text
                        label={LABEL("Controlled:")}
                        placeholder="Driven by state..."
                        value={controlledTextVal}
                        onValueChange={setControlledTextVal}
                    />
                    <button type="button" className="button is-small mt-1" onClick={() => setControlledTextVal("Set from parent")}>
                        Set text from outside
                    </button>

                    <hr />
                    <p className="help mb-2 mt-2">All colors:</p>
                    <div className="columns is-multiline">
                        {COLORS.map((c) => (
                            <div key={c} className="column is-4">
                                <Text label={LABEL(c)} placeholder={c} style={c} onValueChange={() => {}} />
                            </div>
                        ))}
                    </div>

                    <hr />
                    <p className="help mb-2">All sizes:</p>
                    <div className="columns">
                        {SIZES.map((s) => (
                            <div key={s} className="column is-3">
                                <Text label={LABEL(s)} placeholder={s} size={s} onValueChange={() => {}} />
                            </div>
                        ))}
                    </div>

                    <hr />
                    <p className="help mb-2">Modifiers:</p>
                    <div className="columns">
                        <div className="column is-3">
                            <Text label={LABEL("Rounded")} placeholder="rounded" rounded onValueChange={() => {}} />
                        </div>
                        <div className="column is-3">
                            <Text label={LABEL("Disabled")} placeholder="disabled" disabled onValueChange={() => {}} />
                        </div>
                        <div className="column is-3">
                            <Text label={LABEL("Readonly")} defaultValue="read only" readonly onValueChange={() => {}} />
                        </div>
                        <div className="column is-3">
                            <Text label={LABEL("Loading")} placeholder="loading" loading onValueChange={() => {}} />
                        </div>
                    </div>

                    <hr />
                    <p className="help mb-2">Validation states:</p>
                    <div className="columns">
                        <div className="column is-4">
                            <Text label={LABEL("Valid")} defaultValue="valid input" validationState={VALID} onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <Text label={LABEL("Invalid")} placeholder="..." validationState={INVALID} onValueChange={() => {}} />
                        </div>
                    </div>

                    <hr />
                    <p className="help mb-2">Horizontal label:</p>
                    <Text label={LABEL("Horizontal label:", true)} placeholder="with horizontal label" onValueChange={() => {}} />
                </div>

                {/* Field attributes */}
                <div className="box">
                    <p className="subtitle is-5">Field attributes</p>
                    <p className="help mb-2">
                        Every field takes the native attributes. <code>id</code> ties the label, the hint and the validation message to the
                        field, <code>name</code> defaults to the id, <code>required</code>
                        lets the browser block the submit, <code>ref</code> points at the input element
                    </p>
                    <form onSubmit={onEmailSubmit}>
                        <Text
                            ref={emailRef}
                            label={LABEL("Email:")}
                            id="demo-email"
                            name="email"
                            required
                            autoComplete="email"
                            inputMode="email"
                            pattern="[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}"
                            hint={{ content: "An empty field or an address without a dot blocks the submit" }}
                            onValueChange={() => {}}
                        />
                        <div className="buttons mt-2">
                            <button type="button" className="button is-small" onClick={() => emailRef.current?.focus()}>
                                Focus the field
                            </button>
                            <button type="submit" className="button is-small is-primary">
                                Submit
                            </button>
                        </div>
                    </form>
                    <p className="help mt-2">
                        Submitted <code>email</code>: <strong>{submittedEmail || "(not submitted)"}</strong>
                    </p>
                    <p className="help">
                        Without <code>id</code> a stable generated one is used, so <code>name</code> is stable between renders too.{" "}
                        <code>autoComplete</code>, <code>inputMode</code> and <code>pattern</code> go to the input as is
                    </p>
                </div>
            </div>
        </section>
    );
};

export default TextExamples;
