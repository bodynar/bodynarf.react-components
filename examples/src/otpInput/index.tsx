import { FC, FormEvent, useRef, useState } from "react";

import OtpInput from "@bodynarf/react.components/components/otpInput";
import { ElementColor, ElementSize, ValidationState, ValidationStatus } from "@bodynarf/react.components";

const VALID_CODE: ValidationState = { status: ValidationStatus.Valid, messages: ["Confirmed"] };

const INVALID_CODE: ValidationState = { status: ValidationStatus.Invalid, messages: ["The code has expired, request a new one"] };

const OtpInputExamples: FC = () => {
    const [otp6, setOtp6] = useState("");
    const [otp4, setOtp4] = useState("");
    const [otpPwd, setOtpPwd] = useState("");
    const [otpAlph, setOtpAlph] = useState("");
    const [otpDis, setOtpDis] = useState("123456");
    const [otpForm, setOtpForm] = useState("");
    const [submittedCode, setSubmittedCode] = useState("");
    const otpRef = useRef<HTMLInputElement>(null);

    const onCodeSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setSubmittedCode(String(new FormData(event.currentTarget).get("code") ?? ""));
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">OtpInput</h1>

                {/* Default 6-digit */}
                <div className="box">
                    <p className="subtitle is-5">Default (6 digits)</p>
                    <OtpInput value={otp6} onChange={setOtp6} autoFocus />
                    <p className="help mt-2">
                        Value: <code>{otp6 || "—"}</code>
                    </p>
                </div>

                {/* 4-digit */}
                <div className="box">
                    <p className="subtitle is-5">4-digit PIN</p>
                    <OtpInput value={otp4} onChange={setOtp4} length={4} />
                    <p className="help mt-2">
                        Value: <code>{otp4 || "—"}</code>
                    </p>
                </div>

                {/* Password */}
                <div className="box">
                    <p className="subtitle is-5">Password type</p>
                    <OtpInput value={otpPwd} onChange={setOtpPwd} type="password" />
                    <p className="help mt-2">
                        Value: <code>{otpPwd || "—"}</code>
                    </p>
                </div>

                {/* Alphanumeric */}
                <div className="box">
                    <p className="subtitle is-5">Alphanumeric (numbersOnly=false)</p>
                    <p className="help mb-2">
                        Any character goes, one per cell. Pasting <code>AB-CD</code> or <code>AB CD</code> fills the cells with the letters
                        only; a typed character lands at the caret, even in front of an occupied cell.
                    </p>
                    <OtpInput value={otpAlph} onChange={setOtpAlph} numbersOnly={false} />
                    <p className="help mt-2">
                        Value: <code>{otpAlph || "—"}</code>
                    </p>
                </div>

                {/* Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Disabled</p>
                    <OtpInput value={otpDis} onChange={setOtpDis} disabled />
                </div>

                {/* Label, uncontrolled value and form name */}
                <div className="box">
                    <p className="subtitle is-5">Label, uncontrolled value and form name</p>
                    <OtpInput
                        ref={otpRef}
                        id="signup-code"
                        label="Confirmation code"
                        name="code"
                        defaultValue="1234"
                        onChange={setOtpForm}
                        getCellLabel={(index, length) => `Code digit ${index + 1} of ${length}`}
                    />
                    <div className="buttons mt-2">
                        <button type="button" className="button is-small" onClick={() => otpRef.current?.focus()}>
                            Focus the first cell
                        </button>
                    </div>
                    <p className="help">
                        Value: <code>{otpForm || "—"}</code>
                    </p>
                    <p className="help">
                        <code>label</code> names the group and is bound to the first cell, <code>ref</code> points at it. <code>name</code>{" "}
                        adds a hidden input with the whole value, so a native form submits the field. Every cell takes its accessible name
                        from <code>getCellLabel</code>
                    </p>
                </div>

                {/* Required, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Required, hint and validation</p>

                    <form onSubmit={onCodeSubmit}>
                        <OtpInput
                            id="demo-code"
                            label="Verification code"
                            name="code"
                            length={4}
                            required
                            hint={{ content: "Four digits from the message" }}
                        />
                        <button type="submit" className="button is-small is-primary">
                            Submit
                        </button>
                    </form>
                    <p className="help mt-1">
                        Submitted <code>code</code>: <strong>{submittedCode || "(not submitted)"}</strong>
                    </p>
                    <p className="help">
                        <code>required</code> goes to every cell: the browser blocks the submit until all four are filled in. The hidden
                        input of <code>name</code> carries the whole value; the hint is linked to the group with{" "}
                        <code>aria-describedby</code>
                    </p>

                    <hr />
                    <p className="help mb-2">Validation states — the cells take the state color:</p>
                    <div className="columns">
                        <div className="column is-6">
                            <OtpInput label="Email code" defaultValue="482913" validationState={VALID_CODE} />
                        </div>
                        <div className="column is-6">
                            <OtpInput label="SMS code" defaultValue="4829" validationState={INVALID_CODE} />
                        </div>
                    </div>
                    <p className="help">
                        An invalid state is reported through <code>aria-invalid</code>. The message stands under the cells, as in the other
                        fields
                    </p>

                    <hr />
                    <p className="help mb-2">
                        Without a visible label: <code>ariaLabel</code> names the group of cells
                    </p>
                    <OtpInput ariaLabel="One-time password" length={4} />
                    <p className="help">
                        Every cell keeps its own name from <code>getCellLabel</code>. With <code>label</code> set the visible label names
                        the group and <code>ariaLabel</code> has no effect
                    </p>
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Color variants</p>
                    <div className="is-flex" style={{ flexDirection: "column", gap: "1rem" }}>
                        {(
                            [
                                [ElementColor.Default, "Default"],
                                [ElementColor.Primary, "Primary"],
                                [ElementColor.Success, "Success"],
                                [ElementColor.Warning, "Warning"],
                                [ElementColor.Danger, "Danger"],
                                [ElementColor.Info, "Info"]
                            ] as const
                        ).map(([c, label]) => (
                            <div key={c} className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                                <span className="has-text-grey is-size-7" style={{ width: 60 }}>
                                    {label}
                                </span>
                                <OtpInput style={c} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="is-flex" style={{ flexDirection: "column", gap: "1rem" }}>
                        {(
                            [
                                [ElementSize.Small, "Small"],
                                [ElementSize.Normal, "Normal"],
                                [ElementSize.Medium, "Medium"],
                                [ElementSize.Large, "Large"]
                            ] as const
                        ).map(([s, label]) => (
                            <div key={s} className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                                <span className="has-text-grey is-size-7" style={{ width: 60 }}>
                                    {label}
                                </span>
                                <OtpInput size={s} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default OtpInputExamples;
