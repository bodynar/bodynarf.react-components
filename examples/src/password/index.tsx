import { FC, useState } from "react";

import Password from "@bodynarf/react.components/components/primitives/password";
import { LabelConfiguration } from "@bodynarf/react.components";

const LABEL = (caption: string): LabelConfiguration => ({ caption });

const PasswordExamples: FC = () => {
    const [passVal, setPassVal] = useState("");
    const [controlledPassVal, setControlledPassVal] = useState("secret");

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Password</h1>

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
            </div>
        </section>
    );
};

export default PasswordExamples;
