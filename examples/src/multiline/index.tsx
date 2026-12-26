import { FC, useState } from "react";

import Multiline from "@bodynarf/react.components/components/primitives/multiline";
import { LabelConfiguration } from "@bodynarf/react.components";

const LABEL = (caption: string): LabelConfiguration => ({ caption });

const MultilineExamples: FC = () => {
    const [multiVal, setMultiVal] = useState("");
    const [controlledMultiVal, setControlledMultiVal] = useState("Editable text");

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Multiline</h1>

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
            </div>
        </section>
    );
};

export default MultilineExamples;
