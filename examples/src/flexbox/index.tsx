import { FC, ReactNode, useState } from "react";

import Flexbox, { FlexboxProps } from "@bodynarf/react.components/components/flexbox";
import Group from "@bodynarf/react.components/components/group";
import Button from "@bodynarf/react.components/components/button";
import { ButtonStyle } from "@bodynarf/react.components";

/** Captions of the items of the result flexbox */
const ITEM_CAPTIONS: Array<string> = [
    "One",
    "Second item",
    "Third item",
    "Fourth item",
    "Fifth",
    "Sixth",
    "Seventh",
    "Eighth",
    "Ninth",
    "Tenth",
    "Eleventh",
    "Twelfth"
];

/** Colors of the items of the result flexbox */
const ITEM_COLORS: Array<string> = ["is-primary", "is-info", "is-success", "is-warning"];

/** Which of the buttons of a gap control has set its value */
type GapKind = "default" | "number" | "custom";

type GapValue = {
    kind: GapKind;
    value: string | number | undefined;
};

/** What each button of a gap control sets */
const GAP_PRESETS: Record<GapKind, GapValue> = {
    default: { kind: "default", value: undefined },
    number: { kind: "number", value: 2 },
    custom: { kind: "custom", value: "0.25rem" }
};

const GAP_KINDS: Array<GapKind> = ["default", "number", "custom"];

const DIRECTIONS: Array<{ label: string; value: FlexboxProps["direction"] }> = [
    { label: "default", value: undefined },
    { label: "row-reverse", value: "row-reverse" },
    { label: "column", value: "column" },
    { label: "column-reverse", value: "column-reverse" }
];

const JUSTIFIES: Array<{ label: string; value: FlexboxProps["justify"] }> = [
    { label: "default", value: undefined },
    { label: "center", value: "center" },
    { label: "flex-end", value: "flex-end" },
    { label: "space-between", value: "space-between" },
    { label: "space-around", value: "space-around" }
];

const ALIGNS: Array<{ label: string; value: FlexboxProps["align"] }> = [
    { label: "default", value: undefined },
    { label: "flex-start", value: "flex-start" },
    { label: "center", value: "center" },
    { label: "flex-end", value: "flex-end" }
];

const WRAPS: Array<{ label: string; value: FlexboxProps["wrap"] }> = [
    { label: "default", value: undefined },
    { label: "wrap", value: "wrap" },
    { label: "wrap-reverse", value: "wrap-reverse" }
];

/** Numbered tags: their order shows where the flexbox starts */
const orderedTags = ["First", "Second", "Third"].map((caption) => (
    <span key={caption} className="tag">
        {caption}
    </span>
));

/** The items of a column with the free height marked by the position of the tags */
const columnTags = ["One", "Two", "Three"].map((caption) => (
    <span key={caption} className="tag" style={{ width: "6rem" }}>
        {caption}
    </span>
));

/** A dashed frame that shows the bounds of the flexbox; with a height or a width it is larger than the content */
const Frame: FC<{ children: ReactNode; height?: string; width?: string }> = ({ children, height, width }) => (
    <div style={{ border: "1px dashed #dbdbdb", padding: "4px", height, width, overflow: "hidden" }}>{children}</div>
);

type ChoiceProps<T> = {
    /** Name of the prop */
    label: ReactNode;
    options: Array<{ label: string; value: T }>;
    value: T;
    /** Explanation under the control */
    children: ReactNode;
    onChange: (value: T) => void;
};

/** Buttons for the values of a prop */
const Choice = <T,>({ label, options, value, children, onChange }: ChoiceProps<T>) => (
    <div className="field">
        <label className="label">{label}</label>

        <div className="buttons">
            {options.map((option) => (
                <button
                    key={option.label}
                    type="button"
                    className={`button is-small ${value === option.value ? "is-primary" : ""}`}
                    onClick={() => onChange(option.value)}
                >
                    {option.label}
                </button>
            ))}
        </div>

        <p className="help">{children}</p>
    </div>
);

type GapControlProps = {
    /** Name of the prop */
    label: string;
    value: GapValue;
    /** Explanation under the control */
    children: ReactNode;
    onChange: (value: GapValue) => void;
};

/** Buttons for the value of a gap prop: the default, a number in rem or a custom CSS value */
const GapControl = ({ label, value, children, onChange }: GapControlProps) => (
    <div className="field">
        <label className="label">
            <code>{label}</code>
        </label>

        <div className="buttons">
            {GAP_KINDS.map((kind) => (
                <button
                    key={kind}
                    type="button"
                    className={`button is-small ${value.kind === kind ? "is-primary" : ""}`}
                    onClick={() => onChange(GAP_PRESETS[kind])}
                >
                    {kind}
                </button>
            ))}
        </div>

        {value.kind === "number" ? (
            <div className="is-flex is-align-items-center">
                <div className="control" style={{ width: "4rem" }}>
                    <input
                        className="input is-small"
                        type="number"
                        min={0}
                        value={value.value}
                        onChange={(e) => onChange({ kind: "number", value: e.target.value === "" ? 0 : Number(e.target.value) })}
                    />
                </div>

                <span className="help ml-2">a number is the gap in rem</span>
            </div>
        ) : null}

        {value.kind === "custom" ? (
            <div className="is-flex is-align-items-center">
                <div className="control" style={{ width: "6rem" }}>
                    <input
                        className="input is-small"
                        type="text"
                        value={value.value}
                        onChange={(e) => onChange({ kind: "custom", value: e.target.value })}
                    />
                </div>

                <span className="help ml-2">a string is a CSS value</span>
            </div>
        ) : null}

        <p className="help">{children}</p>
    </div>
);

const FlexboxExamples: FC = () => {
    const [itemCount, setItemCount] = useState(4);
    const [direction, setDirection] = useState<FlexboxProps["direction"]>(undefined);
    const [justify, setJustify] = useState<FlexboxProps["justify"]>(undefined);
    const [align, setAlign] = useState<FlexboxProps["align"]>(undefined);
    const [wrap, setWrap] = useState<FlexboxProps["wrap"]>(undefined);
    const [gap, setGap] = useState<GapValue>(GAP_PRESETS.default);
    const [rowGap, setRowGap] = useState<GapValue>(GAP_PRESETS.default);
    const [columnGap, setColumnGap] = useState<GapValue>(GAP_PRESETS.default);
    const [title, setTitle] = useState("Items in a flexbox");
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);

    const isColumn = direction === "column" || direction === "column-reverse";
    const wraps = wrap !== undefined;

    const gapValue = (value: GapValue): string | number | undefined => (value.kind === "default" ? undefined : value.value);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Flexbox</h1>

                <p className="block help">
                    A flexbox container: the items are laid out in a row by default, without a gap, and do not wrap. Unlike{" "}
                    <code>Group</code> and <code>Stack</code> it takes the direction as a prop and sets no gap of its own. Everything on
                    this page configures the flexbox in the box on the right.
                </p>

                <div className="columns">
                    <div className="column is-6-desktop">
                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <Choice
                                label="Items"
                                options={[
                                    { label: "4", value: 4 },
                                    { label: "12", value: 12 }
                                ]}
                                value={itemCount}
                                onChange={setItemCount}
                            >
                                How many items are in the flexbox. The second item is taller than the others.
                            </Choice>

                            <Choice
                                label={
                                    <>
                                        Direction (<code>direction</code>)
                                    </>
                                }
                                options={DIRECTIONS}
                                value={direction}
                                onChange={setDirection}
                            >
                                Where the main axis goes. The default is <code>row</code>. In a column the items are as wide as the flexbox
                                and <code>justify</code> moves them up and down.
                            </Choice>

                            <Choice
                                label={
                                    <>
                                        Distribution (<code>justify</code>)
                                    </>
                                }
                                options={JUSTIFIES}
                                value={justify}
                                onChange={setJustify}
                            >
                                Where the free space of the main axis goes: the width in a row, the height in a column. The default is{" "}
                                <code>flex-start</code>. With a <code>*-reverse</code> direction it counts from the end edge.
                            </Choice>

                            <Choice
                                label={
                                    <>
                                        Alignment (<code>align</code>)
                                    </>
                                }
                                options={ALIGNS}
                                value={align}
                                onChange={setAlign}
                            >
                                Where an item stands on the cross axis. The default is <code>stretch</code>: an item is as tall as the
                                tallest item of the row, as wide as the flexbox in a column.
                            </Choice>

                            <Choice
                                label={
                                    <>
                                        Wrapping (<code>wrap</code>)
                                    </>
                                }
                                options={WRAPS}
                                value={wrap}
                                onChange={setWrap}
                            >
                                What happens to the items that do not fit. The default is <code>nowrap</code>: they stay on one line — the
                                tags cannot shrink, so 12 of them run out of the frame and are cut off.
                            </Choice>
                        </div>
                    </div>

                    <div className="column is-6-desktop">
                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <Frame height={isColumn ? "16rem" : undefined}>
                                <Flexbox
                                    align={align}
                                    columnGap={gapValue(columnGap)}
                                    direction={direction}
                                    gap={gapValue(gap)}
                                    justify={justify}
                                    rowGap={gapValue(rowGap)}
                                    wrap={wrap}
                                    title={title}
                                    className={tinted ? "has-background-light" : undefined}
                                    data={tagged ? { "data-demo": "flexbox" } : undefined}
                                >
                                    {ITEM_CAPTIONS.slice(0, itemCount).map((caption, index) => (
                                        <span
                                            key={caption}
                                            className={`tag ${ITEM_COLORS[index % ITEM_COLORS.length]} ${index === 1 ? "py-3" : ""}`}
                                        >
                                            {caption}
                                        </span>
                                    ))}
                                </Flexbox>
                            </Frame>

                            <p className="help">
                                The frame is taller than the flexbox in a column on purpose: <code>justify</code> needs free height to work
                                with. In a row the flexbox is a block, as wide as the frame and as tall as its items. Hover the flexbox to
                                see the <code>title</code>, the <code>data</code> attribute is visible in the developer tools.
                            </p>
                        </div>

                        <div className="box">
                            <GapControl label="gap" value={gap} onChange={setGap}>
                                The distance between the items, both between the rows and between the columns. The default is <code>0</code>
                                : the items touch each other.
                            </GapControl>

                            <GapControl label="rowGap" value={rowGap} onChange={setRowGap}>
                                The distance between the rows of the items. It overrides the row part of <code>gap</code>.
                                {!isColumn && !wraps ? (
                                    <>
                                        {" "}
                                        <strong>Not visible now:</strong> the items are in a single row. Choose a column{" "}
                                        <code>direction</code> or turn on <code>wrap</code>.
                                    </>
                                ) : null}
                            </GapControl>

                            <GapControl label="columnGap" value={columnGap} onChange={setColumnGap}>
                                The distance between the columns of the items. It overrides the column part of <code>gap</code>.
                                {isColumn && (!wraps || itemCount === 4) ? (
                                    <>
                                        {" "}
                                        <strong>Not visible now:</strong> the items are in a single column. Choose a row{" "}
                                        <code>direction</code>, or turn on <code>wrap</code> and take 12 items.
                                    </>
                                ) : null}
                            </GapControl>

                            <div className="field">
                                <label className="checkbox">
                                    <input type="checkbox" checked={tinted} onChange={(e) => setTinted(e.target.checked)} /> Extra class (
                                    <code>className</code>): <code>has-background-light</code>
                                </label>
                            </div>

                            <div className="field">
                                <label className="label">
                                    Title (<code>title</code>)
                                </label>
                                <div className="control" style={{ width: "16rem" }}>
                                    <input
                                        className="input is-small"
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input type="checkbox" checked={tagged} onChange={(e) => setTagged(e.target.checked)} /> Data attribute
                                    (<code>data</code>): <code>data-demo=&quot;flexbox&quot;</code>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">
                                <code>direction</code>: where the main axis goes
                            </p>

                            {DIRECTIONS.slice(1).map((option) => (
                                <div key={option.label} className="mb-2">
                                    <p className="help mb-1">
                                        <code>{option.label}</code>
                                    </p>

                                    <Frame height={option.label.startsWith("column") ? "8rem" : undefined}>
                                        <Flexbox direction={option.value} justify="space-between">
                                            {orderedTags}
                                        </Flexbox>
                                    </Frame>
                                </div>
                            ))}

                            <p className="help">
                                The <code>*-reverse</code> values start from the end of the axis: the first item is the rightmost or the
                                lowest one, and <code>justify</code> counts from that edge too.
                            </p>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                <code>align</code> in a row: where an item stands by height
                            </p>

                            {ALIGNS.map((option) => (
                                <div key={option.label} className="mb-2">
                                    <p className="help mb-1">
                                        <code>{option.label}</code>
                                    </p>

                                    <Frame>
                                        <Flexbox align={option.value}>
                                            <span className="tag">One</span>
                                            <span className="tag is-link py-5">Two</span>
                                            <span className="tag">Three</span>
                                        </Flexbox>
                                    </Frame>
                                </div>
                            ))}

                            <p className="help">
                                The second tag is taller than the others. With the default <code>stretch</code> every item is as tall as it.
                            </p>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                <code>justify</code> in a column: where the free height goes
                            </p>

                            {JUSTIFIES.map((option) => (
                                <div key={option.label} className="mb-2">
                                    <p className="help mb-1">
                                        <code>{option.label}</code>
                                    </p>

                                    <Frame height="8rem">
                                        <Flexbox direction="column" justify={option.value}>
                                            {columnTags}
                                        </Flexbox>
                                    </Frame>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">
                                <code>gap</code>, <code>rowGap</code> and <code>columnGap</code>: wrapped tags in a frame <code>16rem</code>{" "}
                                wide
                            </p>

                            <div className="columns">
                                <div className="column">
                                    <p className="help mb-1">default</p>

                                    <Frame width="16rem">
                                        <Flexbox wrap="wrap">
                                            {ITEM_CAPTIONS.slice(0, 8).map((caption) => (
                                                <span key={caption} className="tag">
                                                    {caption}
                                                </span>
                                            ))}
                                        </Flexbox>
                                    </Frame>
                                </div>

                                <div className="column">
                                    <p className="help mb-1">
                                        <code>gap={"{1}"}</code>
                                    </p>

                                    <Frame width="16rem">
                                        <Flexbox gap={1} wrap="wrap">
                                            {ITEM_CAPTIONS.slice(0, 8).map((caption) => (
                                                <span key={caption} className="tag">
                                                    {caption}
                                                </span>
                                            ))}
                                        </Flexbox>
                                    </Frame>
                                </div>

                                <div className="column">
                                    <p className="help mb-1">
                                        <code>
                                            rowGap={"{0.25}"} columnGap={"{1}"}
                                        </code>
                                    </p>

                                    <Frame width="16rem">
                                        <Flexbox rowGap={0.25} columnGap={1} wrap="wrap">
                                            {ITEM_CAPTIONS.slice(0, 8).map((caption) => (
                                                <span key={caption} className="tag">
                                                    {caption}
                                                </span>
                                            ))}
                                        </Flexbox>
                                    </Frame>
                                </div>
                            </div>

                            <p className="help">
                                The tags do not fit one line and wrap: <code>rowGap</code> is the distance between the lines,{" "}
                                <code>columnGap</code> — between the tags of a line. A number is the gap in rem, a string is a CSS value
                                used as is.
                            </p>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">A header: the title against the left edge, the buttons against the right one</p>

                            <Frame>
                                <Flexbox justify="space-between" align="center">
                                    <p className="has-text-weight-semibold">Orders</p>

                                    <Group>
                                        <Button caption="Export" style={ButtonStyle.Default} onClick={() => {}} />

                                        <Button caption="New order" style={ButtonStyle.Primary} onClick={() => {}} />
                                    </Group>
                                </Flexbox>
                            </Frame>

                            <p className="help">
                                <code>justify=&quot;space-between&quot;</code> puts the free width between the two items,{" "}
                                <code>align=&quot;center&quot;</code> keeps the title in the middle of the buttons.
                            </p>
                        </div>

                        <div className="column">
                            <p className="help mb-1">A column: the buttons at the bottom of a panel</p>

                            <div
                                className="is-flex is-flex-direction-column"
                                style={{ border: "1px dashed #dbdbdb", padding: "4px", height: "11rem" }}
                            >
                                <Flexbox className="is-flex-grow-1" direction="column" justify="space-between">
                                    <p>Panel content</p>

                                    <Group>
                                        <Button caption="Cancel" style={ButtonStyle.Default} onClick={() => {}} />

                                        <Button caption="Save" style={ButtonStyle.Primary} onClick={() => {}} />
                                    </Group>
                                </Flexbox>
                            </div>

                            <p className="help">
                                The flexbox is a flex item of the frame and <code>is-flex-grow-1</code> makes it fill the height of the
                                frame — <code>justify</code> has free height to push the buttons down.
                            </p>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                <code>className=&quot;is-align-items-center&quot;</code>: a Bulma helper wins over the prop
                            </p>

                            <Frame>
                                <Flexbox align="flex-end" className="is-align-items-center">
                                    <span className="tag">One</span>
                                    <span className="tag is-link py-5">Two</span>
                                    <span className="tag">Three</span>
                                </Flexbox>
                            </Frame>

                            <p className="help">
                                The props are custom properties and the rules of the component are plain, so the helpers keep their
                                priority: <code>is-flex-direction-column</code>, <code>is-flex-wrap-wrap</code>,
                                <code>is-justify-content-center</code> work the same way.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FlexboxExamples;
