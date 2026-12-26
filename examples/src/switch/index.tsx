import { FC, FormEvent, useState } from "react";

import Switch from "@bodynarf/react.components/components/primitives/switch";
import { ElementColor, ValidationState, ValidationStatus } from "@bodynarf/react.components";

const COLORS = [
    ElementColor.Default,
    ElementColor.Primary,
    ElementColor.Info,
    ElementColor.Success,
    ElementColor.Warning,
    ElementColor.Danger
];

const VALID: ValidationState = { status: ValidationStatus.Valid, messages: ["Looks good!"] };
const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["This field is required"] };

const SwitchExamples: FC = () => {
    const [switchVal, setSwitchVal] = useState(false);
    const [controlledSwitch, setControlledSwitch] = useState(true);
    const [submittedPowerOff, setSubmittedPowerOff] = useState("");

    // The form has one field: the line under it shows what the browser submitted under its name
    const onPowerOffSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setSubmittedPowerOff(String(new FormData(event.currentTarget).get("power-off") ?? ""));
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Switch</h1>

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
                    <form onSubmit={onPowerOffSubmit}>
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
            </div>
        </section>
    );
};

export default SwitchExamples;
