import { FC, useState } from "react";

import { Color } from "@bodynarf/utils";
import ColorPicker from "@bodynarf/react.components/components/primitives/color";
import { ElementPosition, LabelConfiguration, ValidationState, ValidationStatus } from "@bodynarf/react.components";

const LABEL = (caption: string): LabelConfiguration => ({ caption });

const VALID: ValidationState = { status: ValidationStatus.Valid, messages: ["Looks good!"] };

const CONTROLLED_COLORS: Array<{ caption: string; value: Color }> = [
    { caption: "Red", value: { red: 231, green: 76, blue: 60 } },
    { caption: "Green", value: { red: 35, green: 209, blue: 96 } },
    { caption: "Blue", value: { red: 50, green: 115, blue: 220 } }
];

const ColorExamples: FC = () => {
    const [colorVal, setColorVal] = useState<Color | undefined>(undefined);
    const [controlledColor, setControlledColor] = useState<Color | undefined>(CONTROLLED_COLORS[0].value);

    // ColorPicker reports an {red, green, blue} object — format it for display
    const colorCss = colorVal ? `rgb(${colorVal.red}, ${colorVal.green}, ${colorVal.blue})` : undefined;

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Color</h1>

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
            </div>
        </section>
    );
};

export default ColorExamples;
