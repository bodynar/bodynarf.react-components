import { FC, useState } from "react";

import Slider from "@bodynarf/react.components/components/primitives/slider";
import { ElementColor, LabelConfiguration } from "@bodynarf/react.components";

const LABEL = (caption: string): LabelConfiguration => ({ caption });

const COLORS = [
    ElementColor.Default,
    ElementColor.Primary,
    ElementColor.Info,
    ElementColor.Success,
    ElementColor.Warning,
    ElementColor.Danger
];

const SliderExamples: FC = () => {
    const [sliderVal, setSliderVal] = useState(50);
    const [controlledSlider, setControlledSlider] = useState(25);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Slider</h1>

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
            </div>
        </section>
    );
};

export default SliderExamples;
