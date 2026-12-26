import { FC, useState } from "react";

import NumberInput from "@bodynarf/react.components/components/primitives/number";
import { LabelConfiguration } from "@bodynarf/react.components";

const LABEL = (caption: string): LabelConfiguration => ({ caption });

const NumberInputExamples: FC = () => {
    const [numVal, setNumVal] = useState<number | undefined>(42);
    const [controlledNum, setControlledNum] = useState<number | undefined>(7);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">NumberInput</h1>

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
            </div>
        </section>
    );
};

export default NumberInputExamples;
