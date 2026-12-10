import { CSSProperties, FC, ReactNode, useState } from "react";

import Space, { SpaceSize } from "@bodynarf/react.components/components/space";
import Button from "@bodynarf/react.components/components/button";
import { ButtonStyle, ElementSize } from "@bodynarf/react.components";


const SIZES: Array<{ label: string; value: ElementSize; css: string }> = [
    { label: "small", value: ElementSize.Small, css: "0.75rem" },
    { label: "normal", value: ElementSize.Normal, css: "1rem" },
    { label: "medium", value: ElementSize.Medium, css: "1.25rem" },
    { label: "large", value: ElementSize.Large, css: "1.5rem" },
];

/** The values the `px` and `custom` buttons of a size control set */
const PX_VALUE = 40;
const CSS_VALUE = "3rem";

/** Sizes as they are written in the code: a number is pixels, a string is a CSS value */
const CUSTOM_SIZES: Array<{ caption: string; value: SpaceSize }> = [
    { caption: "h={4}", value: 4 },
    { caption: "h={24}", value: 24 },
    { caption: "h=\"0.5rem\"", value: "0.5rem" },
    { caption: "h=\"2em\"", value: "2em" },
];

/** Which of the buttons of a size control has set its value */
type SizeKind =
    | "unset"
    | "named"
    | "px"
    | "custom";

/** The kind is kept apart from the value: a custom value equal to a named size stays custom */
type SizeValue = {
    kind: SizeKind;
    value: SpaceSize | undefined;
};

const UNSET: SizeValue = { kind: "unset", value: undefined };

type SizeControlProps = {
    /** Name of the prop */
    label: ReactNode;
    size: SizeValue;
    /** Explanation under the control */
    children: ReactNode;
    onChange: (size: SizeValue) => void;
};

const buttonClass = (active: boolean): string => `button is-small ${active ? "is-primary" : ""}`;

/** Buttons for the kinds of a size value; the `px` and `custom` ones open an input */
const SizeControl: FC<SizeControlProps> = ({ label, size, children, onChange }) => {
    const { kind, value } = size;

    return (
        <div className="field">
            <label className="label">{label}</label>

            <div className="buttons">
                <button
                    type="button"
                    className={buttonClass(kind === "unset")}
                    onClick={() => onChange(UNSET)}
                >
                    unset
                </button>

                {SIZES.map(s => (
                    <button
                        key={s.label}
                        type="button"
                        className={buttonClass(kind === "named" && value === s.value)}
                        onClick={() => onChange({ kind: "named", value: s.value })}
                    >
                        {s.label}
                    </button>
                ))}
            </div>

            <div className="is-flex is-align-items-center">
                <div className="buttons mb-0 is-flex-shrink-0">
                    <button
                        type="button"
                        className={buttonClass(kind === "px")}
                        onClick={() => onChange({ kind: "px", value: PX_VALUE })}
                    >
                        px
                    </button>

                    <button
                        type="button"
                        className={buttonClass(kind === "custom")}
                        onClick={() => onChange({ kind: "custom", value: CSS_VALUE })}
                    >
                        custom
                    </button>
                </div>

                {kind === "px"
                    ? (
                        <>
                            <div className="control ml-2" style={{ width: "4rem" }}>
                                <input
                                    className="input is-small"
                                    type="number"
                                    min={0}
                                    value={value ?? ""}
                                    onChange={e => onChange({ kind: "px", value: e.target.value === "" ? undefined : Number(e.target.value) })}
                                />
                            </div>

                            <span className="help ml-2">a number is a number of pixels</span>
                        </>
                    )
                    : null}

                {kind === "custom"
                    ? (
                        <>
                            <div className="control ml-2" style={{ width: "6rem" }}>
                                <input
                                    className="input is-small"
                                    type="text"
                                    value={value ?? ""}
                                    onChange={e => onChange({ kind: "custom", value: e.target.value })}
                                />
                            </div>

                            <span className="help ml-2">a string is a CSS value</span>
                        </>
                    )
                    : null}
            </div>

            <p className="help">{children}</p>
        </div>
    );
};

const SpaceExamples: FC = () => {
    const [height, setHeight] = useState<SizeValue>({ kind: "named", value: ElementSize.Normal });
    const [width, setWidth] = useState<SizeValue>({ kind: "named", value: ElementSize.Normal });
    const [tinted, setTinted] = useState(true);
    const [tagged, setTagged] = useState(true);
    const [title, setTitle] = useState("A gap between the blocks");

    const space = (
        <Space
            h={height.value}
            w={width.value}
            title={title}
            className={tinted ? "has-background-grey-light" : undefined}
            data={tagged ? { "data-demo": "space" } : undefined}
        />
    );

    const tightBlocks = (
        <>
            <div className="has-background-info-light p-2" style={{ width: "11rem" }}>A block with a text</div>

            <Space
                w={ElementSize.Medium}
                className="has-background-primary"
            />

            <div className="has-background-success-light p-2" style={{ width: "11rem" }}>Another block with a text</div>
        </>
    );

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Space</h1>

                        <p className="block help">
                            An empty block of a given height (<code>h</code>) and width (<code>w</code>).
                            It pushes the neighbouring elements apart with its own size, so it works
                            in a column, in a flex row and in a grid. Everything on this page configures
                            the space shown in the box below.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <SizeControl
                                label={<>Height (<code>h</code>)</>}
                                size={height}
                                onChange={setHeight}
                            >
                                How tall the space is. A named size is the size of Bulma with that
                                name, a number is a number of pixels, a custom value is any CSS value
                                (rem, em, %, vh, calc(…)). Unset — the space has no height of its own.
                            </SizeControl>

                            <SizeControl
                                label={<>Width (<code>w</code>)</>}
                                size={width}
                                onChange={setWidth}
                            >
                                How wide the space is; the same kinds of values as <code>h</code>. It
                                moves the neighbours apart where the width of an element counts — in
                                the flex row of the result, in a grid. In a column it only narrows the
                                tinted space: the block below stays where it is.
                            </SizeControl>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={tinted}
                                        onChange={e => setTinted(e.target.checked)}
                                    />
                                    {" "}Extra class (<code>className</code>): <code>has-background-grey-light</code>
                                </label>
                            </div>
                            <p className="help">
                                The space is transparent by itself — the Bulma helper tints it to show
                                its size. Other helpers work the same way, see <code>is-flex-grow-1</code>{" "}
                                in the variants.
                            </p>

                            <div className="field">
                                <label className="label">Title (<code>title</code>)</label>
                                <div className="control" style={{ width: "16rem" }}>
                                    <input
                                        className="input is-small"
                                        type="text"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={tagged}
                                        onChange={e => setTagged(e.target.checked)}
                                    />
                                    {" "}Data attribute (<code>data</code>): <code>data-demo="space"</code>
                                </label>
                            </div>
                        </div>

                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <p className="help mb-1">In a column: <code>h</code> between two blocks</p>
                            <div>
                                <div className="has-background-info-light p-2">Block above</div>

                                {space}

                                <div className="has-background-success-light p-2">Block below</div>
                            </div>

                            <p className="help mb-1 mt-4">In a flex row: <code>w</code> between two blocks</p>
                            <div className="is-flex">
                                <div className="has-background-info-light p-2">Left block</div>

                                {space}

                                <div className="has-background-success-light p-2">Right block</div>
                            </div>

                            <p className="help">
                                The same space in both rows. With <code>h</code> set the space in the row
                                is <code>h</code> tall, without <code>h</code> it is as tall as the row. Hover
                                it to see the <code>title</code>, the <code>data</code> attribute is visible
                                in the developer tools.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column is-5">
                            <p className="help mb-3">
                                Named sizes — the sizes of Bulma. In every column <code>w</code> in a
                                flex row, under it <code>h</code> in a column
                            </p>

                            <div className="is-flex">
                                {SIZES.map(s => (
                                    <div key={s.label} className="mr-5">
                                        <p className="help mb-1">{s.label}</p>
                                        <p className="help mb-2"><code>{s.css}</code></p>

                                        <div className="is-flex">
                                            <span className="tag">A</span>

                                            <Space
                                                w={s.value}
                                                className="has-background-primary"
                                            />

                                            <span className="tag">B</span>
                                        </div>

                                        <div className="is-flex is-flex-direction-column is-align-items-center mt-2">
                                            <span className="tag">A</span>

                                            <Space
                                                h={s.value}
                                                className="has-background-primary is-align-self-stretch"
                                            />

                                            <span className="tag">B</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="column">
                            <p className="help mb-2">
                                A number is pixels, a string is a CSS value used as is
                            </p>

                            {CUSTOM_SIZES.map(c => (
                                <div key={c.caption} className="is-flex is-align-items-center mb-2">
                                    <span className="is-flex-grow-1"><code>{c.caption}</code></span>

                                    <div style={{ width: "5rem" }}>
                                        <Space
                                            h={c.value}
                                            className="has-background-primary"
                                        />
                                    </div>
                                </div>
                            ))}

                            <p className="help">
                                For a size of its own, above the <code>large</code> of Bulma — like
                                <code> h="2rem"</code>.
                            </p>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                The same as the Bulma helpers: <code>normal</code> is the 1rem of
                                {" "}<code>mt-4</code>, <code>small</code> and <code>large</code> are
                                {" "}<code>mt-3</code> and <code>mt-5</code>
                            </p>

                            <div className="is-flex">
                                <div className="mr-4">
                                    <p className="help mb-1"><code>mt-4</code></p>
                                    <div className="has-background-info-light p-2">Top</div>
                                    <div className="has-background-info-light p-2 mt-4">Bottom</div>
                                </div>

                                <div>
                                    <p className="help mb-1"><code>h="normal"</code></p>
                                    <div className="has-background-info-light p-2">Top</div>

                                    <Space h={ElementSize.Normal} />

                                    <div className="has-background-info-light p-2">Bottom</div>
                                </div>
                            </div>

                            <p className="help mb-1 mt-4">
                                A named size can be redefined on a wrapper:
                                {" "}<code>--bbr-space-normal: 3rem</code> here, so <code>normal</code>
                                {" "}is 48px wide
                            </p>

                            <div
                                className="is-flex"
                                style={{ "--bbr-space-normal": "3rem" } as CSSProperties}
                            >
                                <span className="tag">A</span>

                                <Space
                                    w={ElementSize.Normal}
                                    className="has-background-primary"
                                />

                                <span className="tag">B</span>
                            </div>

                            <p className="help mb-1 mt-4">
                                Without <code>h</code> the space is as tall as the flex row: a divider
                                with <code>w</code>
                            </p>

                            <div className="is-flex">
                                <div className="p-2">First block</div>

                                <Space
                                    w="1px"
                                    className="has-background-grey-lighter"
                                />

                                <div className="p-2">Second block</div>
                            </div>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">
                                A flexible spacer: <code>is-flex-grow-1</code> in <code>className</code>{" "}
                                takes all the free room and pushes the button to the right edge
                            </p>

                            <div className="is-flex is-align-items-center">
                                <strong>Order #1024</strong>

                                <Space className="is-flex-grow-1" />

                                <Button
                                    caption="Pay"
                                    style={ButtonStyle.Primary}
                                    onClick={() => {}}
                                />
                            </div>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                A tight line: the lower row is <code>14rem</code> wide — the blocks give
                                way, the space keeps its width
                            </p>

                            <div className="is-flex mb-2">
                                {tightBlocks}
                            </div>

                            <div className="is-flex" style={{ width: "14rem" }}>
                                {tightBlocks}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SpaceExamples;
