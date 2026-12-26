import { FC, ReactNode, useState } from "react";

import Group, { GroupProps } from "@bodynarf/react.components/components/group";
import Button from "@bodynarf/react.components/components/button";
import { ButtonStyle } from "@bodynarf/react.components";

/** Text of the items of the result row: the words wrap inside an item, so the items differ in height */
const ITEM_CAPTIONS: Array<string> = ["One", "Second item", "Third one is taller", "Fourth item", "Fifth", "Sixth item"];

/** Colors of the items of the result row */
const ITEM_COLORS: Array<string> = ["is-primary", "is-info", "is-success", "is-warning", "is-danger", "is-link"];

/** Which of the buttons of the `gap` control has set its value */
type GapKind = "default" | "number" | "custom";

type GapValue = {
    kind: GapKind;
    value: string | number | undefined;
};

const DEFAULT_GAP: GapValue = { kind: "default", value: undefined };

/** The values the `number` and `custom` buttons of the `gap` control set */
const NUMBER_GAP = 2;
const CUSTOM_GAP = "0.25rem";

const ALIGNS: Array<{ label: string; value: GroupProps["align"] }> = [
    { label: "default", value: undefined },
    { label: "flex-start", value: "flex-start" },
    { label: "flex-end", value: "flex-end" },
    { label: "stretch", value: "stretch" }
];

const JUSTIFIES: Array<{ label: string; value: GroupProps["justify"] }> = [
    { label: "default", value: undefined },
    { label: "center", value: "center" },
    { label: "flex-end", value: "flex-end" },
    { label: "space-between", value: "space-between" },
    { label: "space-around", value: "space-around" }
];

const WRAPS: Array<{ label: string; value: GroupProps["wrap"] }> = [
    { label: "default", value: undefined },
    { label: "nowrap", value: "nowrap" },
    { label: "wrap-reverse", value: "wrap-reverse" }
];

/** An item of the result row: a tag of a fixed width, its text wraps inside */
const Item: FC<{ caption: string; color?: string }> = ({ caption, color }) => (
    <span
        className={`tag ${color ?? ""}`}
        style={{ width: "5rem", height: "auto", minHeight: "2em", whiteSpace: "normal", textAlign: "center" }}
    >
        {caption}
    </span>
);

/** Three one-line tags: the items of the rows in the variants */
const tags = ["One", "Two", "Three"].map((caption) => (
    <span key={caption} className="tag">
        {caption}
    </span>
));

/** Tags for a frame too narrow for them */
const narrowTags = ["One", "Two", "Three", "Four"].map((caption) => (
    <span key={caption} className="tag">
        {caption}
    </span>
));

/** Numbered tags: their order shows where the row starts */
const orderedTags = ["First", "Second", "Third"].map((caption) => (
    <span key={caption} className="tag">
        {caption}
    </span>
));

/** Six tags for a frame too narrow for them in one line */
const wrappingTags = ["One", "Two", "Three", "Four", "Five", "Six"].map((caption) => (
    <span key={caption} className="tag">
        {caption}
    </span>
));

/** An always-off flag: its item renders nothing and is not counted by `grow` */
const SHOW_HIDDEN_ITEM = false;

/** Items of the rows with `grow`: the second one is wider than the others */
const growItems = [
    <span key="one" className="tag">
        One
    </span>,
    <span key="wider" className="has-background-warning-light p-2">
        Wider
    </span>,
    <span key="three" className="tag">
        Three
    </span>
];

/** A dashed frame that shows the bounds of the row */
const Frame: FC<{ children: ReactNode; width?: string }> = ({ children, width }) => (
    <div style={{ border: "1px dashed #dbdbdb", padding: "4px", width }}>{children}</div>
);

type ChoiceProps<T> = {
    /** Name of the prop */
    label: ReactNode;
    options: Array<{ label: string; value: T }>;
    value: T;
    /** Explanation under the control */
    children: ReactNode;
    /** The buttons are disabled while the prop has no effect */
    disabled?: boolean;
    onChange: (value: T) => void;
};

/** Buttons for the values of a prop */
const Choice = <T,>({ label, options, value, children, disabled, onChange }: ChoiceProps<T>) => (
    <div className="field">
        <label className="label">{label}</label>

        <div className="buttons">
            {options.map((option) => (
                <button
                    key={option.label}
                    type="button"
                    className={`button is-small ${value === option.value ? "is-primary" : ""}`}
                    disabled={disabled}
                    onClick={() => onChange(option.value)}
                >
                    {option.label}
                </button>
            ))}
        </div>

        <p className="help">{children}</p>
    </div>
);

const buttonClass = (active: boolean): string => `button is-small ${active ? "is-primary" : ""}`;

const GroupExamples: FC = () => {
    const [itemCount, setItemCount] = useState(3);
    const [grow, setGrow] = useState(false);
    const [preventGrowOverflow, setPreventGrowOverflow] = useState(true);
    const [align, setAlign] = useState<GroupProps["align"]>(undefined);
    const [justify, setJustify] = useState<GroupProps["justify"]>(undefined);
    const [wrap, setWrap] = useState<GroupProps["wrap"]>(undefined);
    const [reverse, setReverse] = useState(false);
    const [gap, setGap] = useState<GapValue>(DEFAULT_GAP);
    const [title, setTitle] = useState("A row of the items");
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Group</h1>

                        <p className="block help">
                            A flexbox container that lays out its children out in a row with a gap between them. The items are centered
                            against each other and wrap to a new line when they do not fit. Everything on this page configures the group in
                            the box below.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <Choice
                                label="Items"
                                options={[
                                    { label: "3", value: 3 },
                                    { label: "6", value: 6 }
                                ]}
                                value={itemCount}
                                onChange={setItemCount}
                            >
                                How many items are in the row. Six do not fit in the frame of the result and wrap. With <code>grow</code>{" "}
                                every line is shared by the items on it: six fit in one line, and when they wrap, the last line is filled
                                too.
                            </Choice>

                            <div className="field">
                                <label className="checkbox">
                                    <input type="checkbox" checked={grow} onChange={(e) => setGrow(e.target.checked)} /> Grow (
                                    <code>grow</code>)
                                </label>
                            </div>
                            <p className="help">
                                The items share the free space of the row in equal parts. An item that renders nothing (<code>null</code>,{" "}
                                <code>false</code>) is not an item; a fragment is not an item either — its children are.
                            </p>

                            <div className="field">
                                <label className="label">
                                    Prevent grow overflow (<code>preventGrowOverflow</code>)
                                </label>
                                <div className="buttons">
                                    <button
                                        type="button"
                                        className={buttonClass(preventGrowOverflow)}
                                        disabled={!grow}
                                        onClick={() => setPreventGrowOverflow(true)}
                                    >
                                        true
                                    </button>

                                    <button
                                        type="button"
                                        className={buttonClass(!preventGrowOverflow)}
                                        disabled={!grow}
                                        onClick={() => setPreventGrowOverflow(false)}
                                    >
                                        false
                                    </button>
                                </div>
                                <p className="help">
                                    <code>true</code> — every item takes exactly one share of its line, whatever its own width;{" "}
                                    <code>false</code> — it grows from its own width, so a wider item stays wider. Works only with{" "}
                                    <code>grow</code>: without it no item grows.
                                </p>
                            </div>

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
                                How the items stand against each other. The default is <code>center</code>; <code>stretch</code> makes every
                                item as tall as the tallest one.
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
                                disabled={grow}
                            >
                                Where the free space of the row goes. The default is <code>flex-start</code>.{" "}
                                {grow
                                    ? "No effect while grow is set: the items take all the free space."
                                    : "Turn grow on and the items take all the free space — nothing is left to distribute."}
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
                                What happens to the items that do not fit in the row. The default is <code>wrap</code> — they move to a new
                                line; with <code>nowrap</code> they are squeezed.
                            </Choice>

                            <div className="field">
                                <label className="checkbox">
                                    <input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} /> Reverse (
                                    <code>reverse</code>)
                                </label>
                            </div>
                            <p className="help">
                                The row starts from the right edge: the first item is the rightmost one. <code>justify</code> counts from
                                that edge too — with its default the items stand on the right.
                            </p>

                            <div className="field">
                                <label className="label">
                                    Gap (<code>gap</code>)
                                </label>

                                <div className="buttons">
                                    <button
                                        type="button"
                                        className={buttonClass(gap.kind === "default")}
                                        onClick={() => setGap(DEFAULT_GAP)}
                                    >
                                        default
                                    </button>

                                    <button
                                        type="button"
                                        className={buttonClass(gap.kind === "number")}
                                        onClick={() => setGap({ kind: "number", value: NUMBER_GAP })}
                                    >
                                        number
                                    </button>

                                    <button
                                        type="button"
                                        className={buttonClass(gap.kind === "custom")}
                                        onClick={() => setGap({ kind: "custom", value: CUSTOM_GAP })}
                                    >
                                        custom
                                    </button>
                                </div>

                                {gap.kind === "default" ? (
                                    <p className="help">
                                        The default is <code>1rem</code>.
                                    </p>
                                ) : null}

                                {gap.kind === "number" ? (
                                    <div className="is-flex is-align-items-center">
                                        <div className="control" style={{ width: "4rem" }}>
                                            <input
                                                className="input is-small"
                                                type="number"
                                                min={0}
                                                value={gap.value}
                                                onChange={(e) =>
                                                    setGap({ kind: "number", value: e.target.value === "" ? 0 : Number(e.target.value) })
                                                }
                                            />
                                        </div>

                                        <span className="help ml-2">a number is the gap in rem</span>
                                    </div>
                                ) : null}

                                {gap.kind === "custom" ? (
                                    <div className="is-flex is-align-items-center">
                                        <div className="control" style={{ width: "6rem" }}>
                                            <input
                                                className="input is-small"
                                                type="text"
                                                value={gap.value}
                                                onChange={(e) => setGap({ kind: "custom", value: e.target.value })}
                                            />
                                        </div>

                                        <span className="help ml-2">a string is a CSS value</span>
                                    </div>
                                ) : null}
                            </div>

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
                                    (<code>data</code>): <code>data-demo=&quot;group&quot;</code>
                                </label>
                            </div>
                        </div>

                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <Frame>
                                <Group
                                    align={align}
                                    justify={justify}
                                    reverse={reverse}
                                    wrap={wrap}
                                    gap={gap.kind === "default" ? undefined : gap.value}
                                    grow={grow}
                                    preventGrowOverflow={preventGrowOverflow}
                                    title={title}
                                    className={tinted ? "has-background-light" : undefined}
                                    data={tagged ? { "data-demo": "group" } : undefined}
                                >
                                    {ITEM_CAPTIONS.slice(0, itemCount).map((caption, index) => (
                                        <Item key={caption} caption={caption} color={ITEM_COLORS[index]} />
                                    ))}
                                </Group>
                            </Frame>

                            <p className="help">
                                The dashed frame is the bounds of the group: it is a block, as wide as its container — the items of the last
                                line leave the free space that <code>justify</code> and <code>grow</code> work with. Hover the group to see
                                the <code>title</code>, the <code>data</code> attribute is visible in the developer tools.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">
                                <code>align</code>: items of different heights
                            </p>

                            {ALIGNS.map((option) => (
                                <div key={option.label} className="mb-2">
                                    <p className="help mb-1">
                                        <code>{option.label}</code>
                                    </p>

                                    <Frame>
                                        <Group align={option.value}>
                                            {ITEM_CAPTIONS.slice(0, 3).map((caption, index) => (
                                                <Item key={caption} caption={caption} color={ITEM_COLORS[index]} />
                                            ))}
                                        </Group>
                                    </Frame>
                                </div>
                            ))}

                            <p className="help mb-1 mt-4">
                                <code>gap</code>: default, <code>{"{2}"}</code>, <code>&quot;0.25rem&quot;</code>
                            </p>

                            <Frame>
                                <Group>{tags}</Group>
                            </Frame>

                            <Frame>
                                <Group gap={2}>{tags}</Group>
                            </Frame>

                            <Frame>
                                <Group gap="0.25rem">{tags}</Group>
                            </Frame>

                            <p className="help">A number is the gap in rem, a string is a CSS value used as is.</p>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                <code>justify</code>: where the free space goes
                            </p>

                            {JUSTIFIES.map((option) => (
                                <div key={option.label} className="mb-2">
                                    <p className="help mb-1">
                                        <code>{option.label}</code>
                                    </p>

                                    <Frame>
                                        <Group justify={option.value}>{tags}</Group>
                                    </Frame>
                                </div>
                            ))}

                            <p className="help mb-1 mt-4">
                                <code>className=&quot;is-justify-content-center&quot;</code>: a Bulma helper wins over the prop
                            </p>

                            <Frame>
                                <Group justify="flex-end" className="is-justify-content-center">
                                    {tags}
                                </Group>
                            </Frame>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                <code>grow</code>: the items share the row in equal parts
                            </p>

                            <Frame>
                                <Group grow>{growItems}</Group>
                            </Frame>

                            <p className="help mb-1 mt-4">
                                <code>grow</code> with <code>preventGrowOverflow={"{false}"}</code>: the items grow from their own width
                            </p>

                            <Frame>
                                <Group grow preventGrowOverflow={false}>
                                    {growItems}
                                </Group>
                            </Frame>

                            <p className="help mb-1 mt-4">
                                <code>grow</code> with an item that cannot shrink to its share: the limit yields to its{" "}
                                <code>min-width</code>, the other items take the rest of the row
                            </p>

                            <Frame>
                                <Group grow>
                                    <span className="tag">One</span>

                                    <div className="has-background-danger-light p-2" style={{ minWidth: "60%" }}>
                                        Too wide for a third of the row
                                    </div>

                                    <span className="tag">Three</span>
                                </Group>
                            </Frame>

                            <p className="help mb-1 mt-4">A child that renders nothing is not an item: two halves</p>

                            <Frame>
                                <Group grow>
                                    {SHOW_HIDDEN_ITEM && <span className="tag">Hidden</span>}

                                    <span className="tag">One</span>

                                    {null}

                                    <span className="tag">Two</span>
                                </Group>
                            </Frame>

                            <p className="help mb-1 mt-4">
                                <code>grow</code> in a narrow frame: every line is shared by the items on it
                            </p>

                            <Frame width="14rem">
                                <Group grow>{wrappingTags}</Group>
                            </Frame>

                            <p className="help mb-1 mt-4">A fragment is not an item: its children are — three equal parts</p>

                            <Frame>
                                <Group grow>
                                    <>
                                        <span className="tag">One</span>

                                        <span className="tag">Two</span>
                                    </>

                                    <span className="tag">Three</span>
                                </Group>
                            </Frame>

                            <p className="help mb-1 mt-4">
                                <code>wrap</code>: the default and <code>nowrap</code> in a narrow frame
                            </p>

                            <div className="is-flex">
                                <div className="mr-3">
                                    <Frame width="11rem">
                                        <Group>{narrowTags}</Group>
                                    </Frame>
                                </div>

                                <Frame width="11rem">
                                    <Group wrap="nowrap">{narrowTags}</Group>
                                </Frame>
                            </div>

                            <p className="help mb-1 mt-4">
                                <code>reverse</code>: the same row from the right edge
                            </p>

                            <Frame>
                                <Group justify="space-between">{orderedTags}</Group>
                            </Frame>

                            <Frame>
                                <Group justify="space-between" reverse>
                                    {orderedTags}
                                </Group>
                            </Frame>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">A header with the actions pushed to the right edge</p>

                            <Frame>
                                <Group>
                                    <strong>Order #1024</strong>

                                    <Button className="ml-auto" caption="Cancel" style={ButtonStyle.Default} onClick={() => {}} />

                                    <Button caption="Save" style={ButtonStyle.Primary} onClick={() => {}} />
                                </Group>
                            </Frame>

                            <p className="help">
                                <code>ml-auto</code> on an item pushes it and the rest of the row to the right edge: Bulma helpers keep
                                working on the items.
                            </p>
                        </div>

                        <div className="column">
                            <p className="help mb-1">Three fields of equal width</p>

                            <Frame>
                                <Group grow gap="0.75rem">
                                    <input className="input" placeholder="First name" />
                                    <input className="input" placeholder="Last name" />
                                    <input className="input" placeholder="Email" />
                                </Group>
                            </Frame>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default GroupExamples;
