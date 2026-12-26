import { FC, FormEvent, useState } from "react";

import RadioGroup from "@bodynarf/react.components/components/primitives/radioGroup";
import { ElementColor, RadioItem, ValidationState, ValidationStatus } from "@bodynarf/react.components";

const COLORS = [
    ElementColor.Default,
    ElementColor.Primary,
    ElementColor.Info,
    ElementColor.Success,
    ElementColor.Warning,
    ElementColor.Danger
];

const RADIO_ITEMS: Array<RadioItem> = [
    { id: "opt1", value: "option1", displayValue: "Option 1" },
    { id: "opt2", value: "option2", displayValue: "Option 2" },
    { id: "opt3", value: "option3", displayValue: "Option 3", disabled: true },
    { id: "opt4", value: "option4", displayValue: "Option 4" }
];

const VALID: ValidationState = { status: ValidationStatus.Valid, messages: ["Looks good!"] };

const SHIPPING_ITEMS: Array<RadioItem> = [
    { id: "pickup", value: "pickup", displayValue: "Store pickup" },
    { id: "courier", value: "courier", displayValue: "Courier" },
    { id: "mail", value: "mail", displayValue: "Mail" }
];

const INVALID_SHIPPING: ValidationState = { status: ValidationStatus.Invalid, messages: ["Courier is not available for this address"] };

const RadioGroupExamples: FC = () => {
    const [radioVal, setRadioVal] = useState<RadioItem | undefined>(RADIO_ITEMS[0]);
    const [submittedShipping, setSubmittedShipping] = useState("");

    // The form has one field: the line under it shows what the browser submitted under its name
    const onShippingSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setSubmittedShipping(String(new FormData(event.currentTarget).get("shipping") ?? ""));
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">RadioGroup</h1>

                <div className="box">
                    <p className="subtitle is-5">Radio Group</p>
                    <RadioGroup items={RADIO_ITEMS} value={radioVal?.id} onValueChange={setRadioVal} />
                    <p className="help mt-1">
                        Selected: <strong>{radioVal?.displayValue ?? "none"}</strong>
                    </p>
                    <button type="button" className="button is-small" onClick={() => setRadioVal(undefined)}>
                        Clear from outside
                    </button>
                    <p className="help mt-1">
                        A controlled group shows no selected option when <code>value</code> is <code>undefined</code>.
                    </p>

                    <hr />
                    <p className="help mb-2">Horizontal:</p>
                    <RadioGroup items={RADIO_ITEMS} horizontal onValueChange={() => {}} />

                    <hr />
                    <p className="help mb-2">
                        Uncontrolled (<code>defaultValue</code> without <code>value</code>):
                    </p>
                    <RadioGroup items={RADIO_ITEMS} defaultValue="opt2" onValueChange={() => {}} />

                    <hr />
                    <p className="help mb-2">Colors:</p>
                    <div className="columns is-multiline">
                        {COLORS.filter((c) => c !== ElementColor.Default).map((c) => (
                            <div key={c} className="column is-4">
                                <p className="help mb-1">{c}</p>
                                <RadioGroup items={RADIO_ITEMS.slice(0, 2)} style={c} value="opt1" onValueChange={() => {}} />
                            </div>
                        ))}
                    </div>

                    <hr />
                    <p className="help mb-2">Circle + Background + Border variants (hasBackgroundColor requires a style):</p>
                    <div className="columns">
                        <div className="column is-4">
                            <RadioGroup items={RADIO_ITEMS.slice(0, 3)} circle value="opt1" onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <RadioGroup
                                items={RADIO_ITEMS.slice(0, 3)}
                                style={ElementColor.Primary}
                                hasBackgroundColor
                                value="opt1"
                                onValueChange={() => {}}
                            />
                        </div>
                        <div className="column is-4">
                            <RadioGroup items={RADIO_ITEMS.slice(0, 3)} withoutBorder value="opt1" onValueChange={() => {}} />
                        </div>
                    </div>

                    <hr />
                    <p className="help mb-2">
                        Group label (<code>label</code>):
                    </p>
                    <RadioGroup items={RADIO_ITEMS.slice(0, 3)} label="Shipping method" horizontal onValueChange={() => {}} />
                    <p className="help">
                        The label is rendered above the options and names the group; the <code>name</code> of the radio inputs defaults to
                        the group <code>id</code>
                    </p>
                </div>

                {/* Radio Group: required, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Radio Group: required, hint and validation</p>

                    <p className="help mb-2">Required in a native form, with a hint:</p>
                    <form onSubmit={onShippingSubmit}>
                        <RadioGroup
                            id="demo-shipping"
                            name="shipping"
                            label="Shipping method"
                            items={SHIPPING_ITEMS}
                            required
                            hint={{ content: "Courier is free for orders over $50" }}
                            onValueChange={() => {}}
                        />
                        <button type="submit" className="button is-small is-primary">
                            Submit
                        </button>
                    </form>
                    <p className="help mt-1">
                        Submitted <code>shipping</code>: <strong>{submittedShipping || "(not submitted)"}</strong>
                    </p>
                    <p className="help">
                        <code>required</code> goes to every radio of the group: with nothing selected the browser blocks the submit. The
                        hint is linked to the group with <code>aria-describedby</code>; the form submits the <code>id</code> of the selected
                        item
                    </p>

                    <hr />
                    <p className="help mb-2">
                        Validation states — the message replaces the hint, the selected option takes the state color:
                    </p>
                    <div className="columns">
                        <div className="column is-6">
                            <RadioGroup
                                label="Valid"
                                items={SHIPPING_ITEMS}
                                defaultValue="pickup"
                                hint={{ content: "This hint is replaced by the message" }}
                                validationState={VALID}
                                onValueChange={() => {}}
                            />
                        </div>
                        <div className="column is-6">
                            <RadioGroup
                                label="Invalid"
                                items={SHIPPING_ITEMS}
                                defaultValue="courier"
                                hint={{ content: "This hint is replaced by the message" }}
                                validationState={INVALID_SHIPPING}
                                onValueChange={() => {}}
                            />
                        </div>
                    </div>
                    <p className="help">
                        Both groups also have a <code>hint</code>. An invalid state is reported through <code>aria-invalid</code>
                    </p>

                    <hr />
                    <p className="help mb-2">
                        Without a visible label: <code>ariaLabel</code> names the group
                    </p>
                    <RadioGroup ariaLabel="Delivery method" items={SHIPPING_ITEMS} horizontal onValueChange={() => {}} />
                    <p className="help">
                        With <code>label</code> set the visible label names the group instead and <code>ariaLabel</code> has no effect
                    </p>
                </div>
            </div>
        </section>
    );
};

export default RadioGroupExamples;
