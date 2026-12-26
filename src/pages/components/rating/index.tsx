import { FC, useState } from "react";

import RatingComponent from "@bodynarf/react.components/components/rating";

import ComponentUseCase from "@app/sharedComponents/useCase";
import ComponentSizeCase from "@app/sharedComponents/sizeUse";
import DemoComponentTitleInfoMessage from "@app/sharedComponents/title";
import CodeExample from "@app/sharedComponents/codeExample";
import SubHeading from "@app/sharedComponents/subHeading";

/** Rating component demo */
const Rating: FC = () => {
    const [value, setValue] = useState(3);
    const [halfValue, setHalfValue] = useState(3.5);
    const [clearableValue, setClearableValue] = useState(3);
    const [maxValue, setMaxValue] = useState(3);

    return (
        <section>
            <DemoComponentTitleInfoMessage
                name="Rating"
                version="1.15"
                baseTypeName="BaseElementProps"
                description="Star-based rating input for reviews and feedback forms. Supports half-star increments and read-only display mode."
            />

            <ComponentUseCase
                caption="Minimal use"
                description="No props required. Provide onChange to make it interactive."
                code={
                    <CodeExample
                        code={[
                            `import { useState } from "react";`,
                            "",
                            `import Rating from "@bodynarf/react.components/components/rating";`,
                            "",
                            "const [value, setValue] = useState(3);",
                            "",
                            `<Rating`,
                            `    value={value}`,
                            `    onChange={setValue}`,
                            `/>`,
                        ].join("\n")}
                    />
                }
            >
                <div>
                    <RatingComponent value={value} onChange={setValue} />
                    <p className="mt-1 has-text-grey">Selected: {value}</p>
                </div>
            </ComponentUseCase>

            <SubHeading>Custom component props</SubHeading>

            <ComponentUseCase
                captionIsCode
                caption="max"
                description="Use 1 to 1000 stars. The default is 5. Values above 1000 after rounding down fall back to 5. For larger scales, convert the value and map onChange back to the original range."
                code={
                    <CodeExample
                        code={[
                            `import Rating from "@bodynarf/react.components/components/rating";`,
                            "",
                            `<Rating`,
                            `    max={10}`,
                            `    value={value}`,
                            `    onChange={setValue}`,
                            `/>`,
                        ].join("\n")}
                    />
                }
            >
                <div>
                    <RatingComponent value={maxValue} max={10} onChange={setMaxValue} />
                    <p className="mt-1 has-text-grey">Selected: {maxValue} / 10</p>
                </div>
            </ComponentUseCase>

            <ComponentUseCase
                captionIsCode
                caption="allowHalf"
                description="Enable half-star values (0.5 increments)."
                code={
                    <CodeExample
                        code={[
                            `import { useState } from "react";`,
                            "",
                            `import Rating from "@bodynarf/react.components/components/rating";`,
                            "",
                            "const [value, setValue] = useState(3.5);",
                            "",
                            `<Rating`,
                            `    allowHalf`,
                            `    value={value}`,
                            `    onChange={setValue}`,
                            `/>`,
                        ].join("\n")}
                    />
                }
            >
                <div>
                    <RatingComponent value={halfValue} allowHalf onChange={setHalfValue} />
                    <p className="mt-1 has-text-grey">Selected: {halfValue}</p>
                </div>
            </ComponentUseCase>

            <ComponentUseCase
                captionIsCode
                caption="clearable"
                description="Allow clicking the currently selected star to reset the value to 0."
                code={
                    <CodeExample
                        code={[
                            `import Rating from "@bodynarf/react.components/components/rating";`,
                            "",
                            `<Rating`,
                            `    clearable`,
                            `    value={value}`,
                            `    onChange={setValue}`,
                            `/>`,
                        ].join("\n")}
                    />
                }
            >
                <div>
                    <RatingComponent value={clearableValue} clearable onChange={setClearableValue} />
                    <p className="mt-1 has-text-grey">Selected: {clearableValue} (click active star to clear)</p>
                </div>
            </ComponentUseCase>

            <ComponentUseCase
                captionIsCode
                caption="readonly"
                description="Render in read-only display mode — no hover or click interactions."
                code={
                    <CodeExample
                        code={[
                            `import Rating from "@bodynarf/react.components/components/rating";`,
                            "",
                            `<Rating`,
                            `    readonly`,
                            `    allowHalf`,
                            `    value={4.5}`,
                            `/>`,
                        ].join("\n")}
                    />
                }
            >
                <RatingComponent value={4.5} allowHalf readonly />
            </ComponentUseCase>

            <ComponentSizeCase
                captionIsCode
                caption="size"
                description="Rating supports all ElementSize values."
                codeProvider={id =>
                    <CodeExample
                        code={[
                            `import { ElementSize } from "@bodynarf/react.components";`,
                            `import Rating from "@bodynarf/react.components/components/rating";`,
                            "",
                            `<Rating`,
                            `    value={3}`,
                            `    size={ElementSize.${id}}`,
                            `/>`,
                        ].join("\n")}
                    />
                }
                componentProvider={size =>
                    <RatingComponent value={3} size={size} />
                }
            />
        </section>
    );
};

export default Rating;
