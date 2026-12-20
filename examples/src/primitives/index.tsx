import { FC, FormEvent, useRef, useState } from "react";

import { Color } from "@bodynarf/utils";

import Text from "@bodynarf/react.components/components/primitives/text";
import NumberInput from "@bodynarf/react.components/components/primitives/number";
import Multiline from "@bodynarf/react.components/components/primitives/multiline";
import Password from "@bodynarf/react.components/components/primitives/password";
import ColorPicker from "@bodynarf/react.components/components/primitives/color";
import Checkbox from "@bodynarf/react.components/components/primitives/checkbox";
import Switch from "@bodynarf/react.components/components/primitives/switch";
import Slider from "@bodynarf/react.components/components/primitives/slider";
import RadioGroup from "@bodynarf/react.components/components/primitives/radioGroup";
import TimePicker from "@bodynarf/react.components/components/primitives/timePicker";
import {
    ElementColor,
    ElementPosition,
    ElementSize,
    LabelConfiguration,
    RadioItem,
    TimeValue,
    ValidationState,
    ValidationStatus
} from "@bodynarf/react.components";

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

const RADIO_ITEMS: Array<RadioItem> = [
    { id: "opt1", value: "option1", displayValue: "Option 1" },
    { id: "opt2", value: "option2", displayValue: "Option 2" },
    { id: "opt3", value: "option3", displayValue: "Option 3", disabled: true },
    { id: "opt4", value: "option4", displayValue: "Option 4" }
];

const VALID: ValidationState = { status: ValidationStatus.Valid, messages: ["Looks good!"] };
const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["This field is required"] };

const SHIPPING_ITEMS: Array<RadioItem> = [
    { id: "pickup", value: "pickup", displayValue: "Store pickup" },
    { id: "courier", value: "courier", displayValue: "Courier" },
    { id: "mail", value: "mail", displayValue: "Mail" }
];

const INVALID_SHIPPING: ValidationState = { status: ValidationStatus.Invalid, messages: ["Courier is not available for this address"] };

const CONTROLLED_COLORS: Array<{ caption: string; value: Color }> = [
    { caption: "Red", value: { red: 231, green: 76, blue: 60 } },
    { caption: "Green", value: { red: 35, green: 209, blue: 96 } },
    { caption: "Blue", value: { red: 50, green: 115, blue: 220 } }
];

const PrimitivesExamples: FC = () => {
    const [textVal, setTextVal] = useState("");
    const [numVal, setNumVal] = useState<number | undefined>(42);
    const [multiVal, setMultiVal] = useState("");
    const [controlledTextVal, setControlledTextVal] = useState("Editable text");
    const [controlledMultiVal, setControlledMultiVal] = useState("Editable text");
    const [passVal, setPassVal] = useState("");
    const [colorVal, setColorVal] = useState<Color | undefined>(undefined);
    const [checkVal, setCheckVal] = useState(false);
    const [switchVal, setSwitchVal] = useState(false);
    const [sliderVal, setSliderVal] = useState(50);
    const [radioVal, setRadioVal] = useState<RadioItem | undefined>(RADIO_ITEMS[0]);
    const [timeVal, setTimeVal] = useState<TimeValue | undefined>();
    const [controlledTime, setControlledTime] = useState<TimeValue | undefined>({ hours: 14, minutes: 30 });
    const [controlledNum, setControlledNum] = useState<number | undefined>(7);
    const [controlledPassVal, setControlledPassVal] = useState("secret");
    const [controlledColor, setControlledColor] = useState<Color | undefined>(CONTROLLED_COLORS[0].value);
    const [controlledSwitch, setControlledSwitch] = useState(true);
    const [controlledSlider, setControlledSlider] = useState(25);
    const [submittedEmail, setSubmittedEmail] = useState("");
    const [submittedShipping, setSubmittedShipping] = useState("");
    const [submittedTerms, setSubmittedTerms] = useState("");
    const [submittedPowerOff, setSubmittedPowerOff] = useState("");
    const emailRef = useRef<HTMLInputElement>(null);

    // ColorPicker reports an {red, green, blue} object — format it for display
    const colorCss = colorVal ? `rgb(${colorVal.red}, ${colorVal.green}, ${colorVal.blue})` : undefined;

    const onEmailSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setSubmittedEmail(String(new FormData(event.currentTarget).get("email") ?? ""));
    };

    // Each of these forms has one field: the line under it shows what the browser submitted under its name
    const submitForm =
        (setResult: (result: string) => void, fieldName: string) =>
        (event: FormEvent<HTMLFormElement>): void => {
            event.preventDefault();
            setResult(String(new FormData(event.currentTarget).get(fieldName) ?? ""));
        };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Primitives (Inputs)</h1>

                {/* Text */}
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

                {/* Number */}
                <div className="box">
                    <p className="subtitle is-5">Number</p>
                    <NumberInput label={LABEL("Quantity:")} defaultValue={numVal} onValueChange={setNumVal} />
                    <p className="help mt-1">
                        Value: <strong>{numVal ?? "(empty)"}</strong>
                    </p>

                    <hr />
                    <div className="columns">
                        <div className="column is-4">
                            <NumberInput
                                label={LABEL("0 – 100, step = 5")}
                                defaultValue={0}
                                min={0}
                                max={100}
                                step={5}
                                onValueChange={() => {}}
                            />
                        </div>
                        <div className="column is-4">
                            <NumberInput label={LABEL("Disabled")} defaultValue={10} disabled onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <NumberInput label={LABEL("Reset on blur")} defaultValue={42} resetToDefaultOnBlur onValueChange={() => {}} />
                        </div>
                    </div>

                    <hr />
                    <p className="help mb-2">
                        Controlled (<code>value</code>); an empty field is reported as <code>undefined</code>:
                    </p>
                    <NumberInput label={LABEL("Controlled:")} value={controlledNum} onValueChange={setControlledNum} />
                    <button type="button" className="button is-small mt-1" onClick={() => setControlledNum(100)}>
                        Set 100 from outside
                    </button>
                </div>

                {/* Multiline */}
                <div className="box">
                    <p className="subtitle is-5">Multiline (Textarea)</p>
                    <Multiline label={LABEL("Message:")} placeholder="Enter your message..." rows={4} onValueChange={setMultiVal} />
                    <p className="help mt-1">
                        Characters: <strong>{multiVal.length}</strong>
                    </p>

                    <hr />
                    <p className="help mb-2">
                        Controlled value (<code>value</code> prop — driven by state):
                    </p>
                    <Multiline
                        label={LABEL("Controlled:")}
                        placeholder="Driven by state..."
                        rows={3}
                        value={controlledMultiVal}
                        onValueChange={setControlledMultiVal}
                    />
                    <button type="button" className="button is-small mt-1" onClick={() => setControlledMultiVal("Set from parent")}>
                        Set text from outside
                    </button>

                    <hr />
                    <div className="columns">
                        <div className="column is-4">
                            <Multiline
                                label={LABEL("Fixed height")}
                                placeholder="Fixed height..."
                                fixed
                                rows={3}
                                onValueChange={() => {}}
                            />
                        </div>
                        <div className="column is-4">
                            <Multiline label={LABEL("Disabled")} placeholder="disabled" disabled onValueChange={() => {}} />
                        </div>
                        <div className="column is-4">
                            <Multiline label={LABEL("Readonly")} defaultValue="read only text" readonly onValueChange={() => {}} />
                        </div>
                    </div>
                </div>

                {/* Password */}
                <div className="box">
                    <p className="subtitle is-5">Password</p>
                    <Password label={LABEL("Password:")} placeholder="Enter password..." onValueChange={setPassVal} />
                    <p className="help mt-1">
                        Length: <strong>{passVal.length} chars</strong>
                    </p>

                    <hr />
                    <div className="columns">
                        <div className="column is-4">
                            <Password
                                label={LABEL("Show toggle")}
                                placeholder="Toggle visibility"
                                canShowPassword
                                onValueChange={() => {}}
                            />
                        </div>
                        <div className="column is-4">
                            <Password label={LABEL("Disabled")} placeholder="disabled" disabled onValueChange={() => {}} />
                        </div>
                    </div>

                    <hr />
                    <p className="help mb-2">
                        Controlled (<code>value</code>) with a custom name of the show button:
                    </p>
                    <Password
                        label={LABEL("Controlled:")}
                        placeholder="Driven by state..."
                        value={controlledPassVal}
                        onValueChange={setControlledPassVal}
                        canShowPassword
                        showPasswordIconTitle="Reveal the password"
                    />
                    <p className="help">
                        The show button is a real button: it is reached with <kbd>Tab</kbd>, reports its pressed state and takes its
                        accessible name from <code>showPasswordIconTitle</code>
                    </p>
                </div>

                {/* Color */}
                <div className="box">
                    <p className="subtitle is-5">Color Picker</p>
                    <ColorPicker label={LABEL("Pick color:")} onValueChange={setColorVal} />
                    <p className="help mt-1">
                        Selected: <strong style={colorCss ? { color: colorCss } : undefined}>{colorCss ?? "(none)"}</strong>
                    </p>

                    <hr />
                    <p className="help mb-2">
                        With preview (<code>preview</code>) and hint:
                    </p>
                    <div className="columns">
                        <div className="column is-4">
                            <ColorPicker
                                label={LABEL("Preview left:")}
                                preview={{ position: ElementPosition.Left }}
                                hint={{ content: "The swatch shows the selected color" }}
                                onValueChange={() => {}}
                            />
                        </div>
                        <div className="column is-4">
                            <ColorPicker
                                label={LABEL("Preview right:")}
                                preview={{ position: ElementPosition.Right }}
                                validationState={VALID}
                                onValueChange={() => {}}
                            />
                        </div>
                    </div>

                    <hr />
                    <p className="help mb-2">
                        Controlled (<code>value</code>):
                    </p>
                    <ColorPicker label={LABEL("Controlled:")} value={controlledColor} onValueChange={setControlledColor} />
                    <div className="buttons mt-1">
                        {CONTROLLED_COLORS.map(({ caption, value }) => (
                            <button key={caption} type="button" className="button is-small" onClick={() => setControlledColor(value)}>
                                {caption}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Checkbox */}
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
                    <form onSubmit={submitForm(setSubmittedTerms, "terms")}>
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
                        The checkmark takes the state color; an invalid state is reported through <code>aria-invalid</code>. A hint
                        or a message stands under the box, as under any other field
                    </p>
                </div>

                {/* Switch */}
                <div className="box">
                    <p className="subtitle is-5">Switch</p>
                    <Switch label={{ caption: "Enable notifications" }} defaultValue={switchVal} onValueChange={setSwitchVal} />
                    <p className="help mt-1">
                        On: <strong>{String(switchVal)}</strong>
                    </p>

                    <hr />
                    <div className="is-flex is-flex-wrap-wrap" style={{ gap: "12px", marginTop: "8px" }}>
                        {COLORS.map((c) => (
                            <Switch
                                key={c}
                                label={{ caption: c }}
                                style={c}
                                defaultValue={c === ElementColor.Success}
                                onValueChange={() => {}}
                            />
                        ))}
                    </div>

                    <hr />
                    <p className="help mb-2">Modifiers:</p>
                    <div className="is-flex" style={{ gap: "16px" }}>
                        <Switch label={{ caption: "Rounded" }} rounded onValueChange={() => {}} />
                        <Switch label={{ caption: "Outlined" }} outlined onValueChange={() => {}} />
                        <Switch label={{ caption: "Thin" }} thin onValueChange={() => {}} />
                        <Switch label={{ caption: "RTL" }} rtl onValueChange={() => {}} />
                        <Switch label={{ caption: "Disabled" }} disabled onValueChange={() => {}} />
                    </div>

                    <hr />
                    <p className="help mb-2">
                        Controlled (<code>checked</code>):
                    </p>
                    <Switch label={{ caption: "Controlled switch" }} checked={controlledSwitch} onValueChange={setControlledSwitch} />
                    <button type="button" className="button is-small mt-1" onClick={() => setControlledSwitch(true)}>
                        Turn on from outside
                    </button>
                    <p className="help">
                        The switch has the <code>switch</code> role: a screen reader reads its state as on or off
                    </p>
                </div>

                {/* Switch: required, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Switch: required, hint and validation</p>

                    <p className="help mb-2">Required in a native form, with a hint:</p>
                    <form onSubmit={submitForm(setSubmittedPowerOff, "power-off")}>
                        <Switch
                            id="demo-power-off"
                            name="power-off"
                            label={{ caption: "The device is powered off" }}
                            required
                            hint={{ content: "The firmware can be updated only while the device is off" }}
                        />
                        <button type="submit" className="button is-small is-primary">
                            Submit
                        </button>
                    </form>
                    <p className="help mt-1">
                        Submitted <code>power-off</code>: <strong>{submittedPowerOff || "(not submitted)"}</strong>
                    </p>
                    <p className="help">
                        With the switch off the browser blocks the submit; a switch that is on submits <code>on</code>. The hint is linked
                        to the input with <code>aria-describedby</code>
                    </p>

                    <hr />
                    <p className="help mb-2">Validation states:</p>
                    <div className="is-flex" style={{ gap: "16px" }}>
                        <Switch label={{ caption: "Valid" }} defaultValue validationState={VALID} onValueChange={() => {}} />
                        <Switch label={{ caption: "Invalid" }} defaultValue validationState={INVALID} onValueChange={() => {}} />
                    </div>
                    <p className="help">
                        An on switch takes the state color; an invalid state is reported through <code>aria-invalid</code>. The message
                        stands under the switch, as in the other fields
                    </p>
                </div>

                {/* Slider */}
                <div className="box">
                    <p className="subtitle is-5">Slider</p>
                    <Slider defaultValue={sliderVal} showValue showMinMax onValueChange={setSliderVal} />
                    <p className="help mt-1">
                        Value: <strong>{sliderVal}</strong>
                    </p>

                    <hr />
                    <p className="help mb-2">With custom min/max, step and value formatter (the min/max labels use it too):</p>
                    <Slider
                        defaultValue={50}
                        min={0}
                        max={200}
                        step={10}
                        showValue
                        showMinMax
                        valueFormatter={(value) => `${value} kg`}
                        onValueChange={() => {}}
                    />

                    <hr />
                    <p className="help mb-2">Default value outside the range is brought into it (300 becomes 200):</p>
                    <Slider defaultValue={300} min={0} max={200} showValue onValueChange={() => {}} />

                    <hr />
                    <p className="help mb-2">Show progress:</p>
                    <Slider defaultValue={60} showProgress showValue onValueChange={() => {}} />

                    <hr />
                    <p className="help mb-2">
                        Label, hint and controlled (<code>value</code>):
                    </p>
                    <Slider
                        label={LABEL("Volume:")}
                        hint={{ content: "0 is mute" }}
                        value={controlledSlider}
                        onValueChange={setControlledSlider}
                        showValue
                    />
                    <button type="button" className="button is-small mt-1" onClick={() => setControlledSlider(80)}>
                        Set 80 from outside
                    </button>
                    <p className="help">
                        The hint is linked to the field with <code>aria-describedby</code>, an invalid
                        <code>validationState</code> marks it with <code>aria-invalid</code>. The shown value is an <code>output</code>{" "}
                        element bound to the field
                    </p>

                    <hr />
                    <p className="help mb-2">Colors:</p>
                    <div className="columns is-multiline">
                        {COLORS.filter((c) => c !== ElementColor.Default).map((c) => (
                            <div key={c} className="column is-6">
                                <p className="help mb-1">{c}</p>
                                <Slider defaultValue={50} style={c} showProgress onValueChange={() => {}} />
                            </div>
                        ))}
                    </div>

                    <hr />
                    <p className="help mb-2">Vertical (100px height):</p>
                    <div style={{ height: "120px", display: "flex", alignItems: "center" }}>
                        <Slider defaultValue={50} vertical verticalHeight="100px" showValue onValueChange={() => {}} />
                    </div>
                </div>

                {/* Radio Group */}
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
                    <form onSubmit={submitForm(setSubmittedShipping, "shipping")}>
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

                {/* Time Picker */}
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

export default PrimitivesExamples;
