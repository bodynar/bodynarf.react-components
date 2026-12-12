import { FC, ReactNode, useState } from "react";

import Stack, { StackProps } from "@bodynarf/react.components/components/stack";
import Group from "@bodynarf/react.components/components/group";
import Button from "@bodynarf/react.components/components/button";
import { ButtonStyle } from "@bodynarf/react.components";


/** Captions of the items of the result stack */
const ITEM_CAPTIONS: Array<string> = [
    "One",
    "Second item",
    "Third item",
    "Fourth item",
];

/** Colors of the items of the result stack */
const ITEM_COLORS: Array<string> = [
    "is-primary",
    "is-info",
    "is-success",
    "is-warning",
];

/** Which of the buttons of the `gap` control has set its value */
type GapKind =
    | "default"
    | "number"
    | "custom";

type GapValue = {
    kind: GapKind;
    value: string | number | undefined;
};

const DEFAULT_GAP: GapValue = { kind: "default", value: undefined };

/** The values the `number` and `custom` buttons of the `gap` control set */
const NUMBER_GAP = 2;
const CUSTOM_GAP = "0.25rem";

const ALIGNS: Array<{ label: string; value: StackProps["align"] }> = [
    { label: "default", value: undefined },
    { label: "flex-start", value: "flex-start" },
    { label: "center", value: "center" },
    { label: "flex-end", value: "flex-end" },
];

const JUSTIFIES: Array<{ label: string; value: StackProps["justify"] }> = [
    { label: "default", value: undefined },
    { label: "center", value: "center" },
    { label: "flex-end", value: "flex-end" },
    { label: "space-between", value: "space-between" },
    { label: "space-around", value: "space-around" },
];

/** Three one-line tags: the items of the stacks in the variants */
const tags = ["One", "Two", "Three"].map(caption => <span key={caption} className="tag">{caption}</span>);

/** Numbered tags: their order shows where the stack starts */
const orderedTags = ["First", "Second", "Third"].map(caption => <span key={caption} className="tag">{caption}</span>);

/** A dashed frame that shows the bounds of the stack; with a height it is taller than the stack */
const Frame: FC<{ children: ReactNode; height?: string }> = ({ children, height }) => (
    <div style={{ border: "1px dashed #dbdbdb", padding: "4px", height }}>
        {children}
    </div>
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
            {options.map(option => (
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

const buttonClass = (active: boolean): string => `button is-small ${active ? "is-primary" : ""}`;

const StackExamples: FC = () => {
    const [itemCount, setItemCount] = useState(3);
    const [align, setAlign] = useState<StackProps["align"]>(undefined);
    const [justify, setJustify] = useState<StackProps["justify"]>(undefined);
    const [reverse, setReverse] = useState(false);
    const [gap, setGap] = useState<GapValue>(DEFAULT_GAP);
    const [title, setTitle] = useState("A column of the items");
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Stack</h1>

                        <p className="block help">
                            A flexbox container that lays out its children out in a column with a gap
                            between them. An item is as wide as the stack and the stack starts from
                            its top by default. Everything on this page configures the stack in the
                            box below.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <Choice
                                label="Items"
                                options={[{ label: "3", value: 3 }, { label: "4", value: 4 }]}
                                value={itemCount}
                                onChange={setItemCount}
                            >
                                How many items are in the stack.
                            </Choice>

                            <Choice
                                label={<>Alignment (<code>align</code>)</>}
                                options={ALIGNS}
                                value={align}
                                onChange={setAlign}
                            >
                                Where an item stands across the width of the stack. The default is{" "}
                                <code>stretch</code>: an item is as wide as the stack.
                            </Choice>

                            <Choice
                                label={<>Distribution (<code>justify</code>)</>}
                                options={JUSTIFIES}
                                value={justify}
                                onChange={setJustify}
                            >
                                Where the free height of the stack goes. The default is{" "}
                                <code>flex-start</code>. The frame of the result is taller than the
                                stack on purpose: a stack that is as tall as its content has no free
                                height to distribute.
                            </Choice>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={reverse}
                                        onChange={e => setReverse(e.target.checked)}
                                    />
                                    {" "}Reverse (<code>reverse</code>)
                                </label>
                            </div>
                            <p className="help">
                                The stack starts from the bottom edge: the first item is the lowest
                                one. <code>justify</code> counts from that edge too — with its default
                                the items stand at the bottom.
                            </p>

                            <div className="field">
                                <label className="label">Gap (<code>gap</code>)</label>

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

                                {gap.kind === "default"
                                    ? (
                                        <p className="help">The default is <code>1rem</code>.</p>
                                    )
                                    : null}

                                {gap.kind === "number"
                                    ? (
                                        <div className="is-flex is-align-items-center">
                                            <div className="control" style={{ width: "4rem" }}>
                                                <input
                                                    className="input is-small"
                                                    type="number"
                                                    min={0}
                                                    value={gap.value}
                                                    onChange={e => setGap({ kind: "number", value: e.target.value === "" ? 0 : Number(e.target.value) })}
                                                />
                                            </div>

                                            <span className="help ml-2">a number is the gap in rem</span>
                                        </div>
                                    )
                                    : null}

                                {gap.kind === "custom"
                                    ? (
                                        <div className="is-flex is-align-items-center">
                                            <div className="control" style={{ width: "6rem" }}>
                                                <input
                                                    className="input is-small"
                                                    type="text"
                                                    value={gap.value}
                                                    onChange={e => setGap({ kind: "custom", value: e.target.value })}
                                                />
                                            </div>

                                            <span className="help ml-2">a string is a CSS value</span>
                                        </div>
                                    )
                                    : null}
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={tinted}
                                        onChange={e => setTinted(e.target.checked)}
                                    />
                                    {" "}Extra class (<code>className</code>): <code>has-background-light</code>
                                </label>
                            </div>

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
                                    {" "}Data attribute (<code>data</code>): <code>data-demo="stack"</code>
                                </label>
                            </div>
                        </div>

                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <Frame height="16rem">
                                <Stack
                                    align={align}
                                    justify={justify}
                                    reverse={reverse}
                                    gap={gap.kind === "default" ? undefined : gap.value}
                                    title={title}
                                    className={tinted ? "has-background-light" : undefined}
                                    data={tagged ? { "data-demo": "stack" } : undefined}
                                >
                                    {ITEM_CAPTIONS.slice(0, itemCount).map((caption, index) => (
                                        <span
                                            key={caption}
                                            className={`tag ${ITEM_COLORS[index]}`}
                                        >
                                            {caption}
                                        </span>
                                    ))}
                                </Stack>
                            </Frame>

                            <p className="help">
                                The dashed frame is taller than the stack on purpose: it sets the
                                free height that <code>justify</code> works with. By itself the stack
                                is a block, as wide as its container and as tall as its content.
                                Hover the stack to see the <code>title</code>, the <code>data</code>{" "}
                                attribute is visible in the developer tools.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1"><code>align</code>: where an item stands across the width</p>

                            {ALIGNS.map(option => (
                                <div key={option.label} className="mb-2">
                                    <p className="help mb-1"><code>{option.label}</code></p>

                                    <Frame>
                                        <Stack align={option.value}>
                                            {tags}
                                        </Stack>
                                    </Frame>
                                </div>
                            ))}

                            <p className="help">
                                An item with its own width is not stretched: the first tag is{" "}
                                <code>6rem</code> wide and stands at the left edge.
                            </p>

                            <Frame>
                                <Stack>
                                    <span className="tag is-link" style={{ width: "6rem" }}>6rem wide</span>
                                    {tags.slice(1)}
                                </Stack>
                            </Frame>

                            <p className="help mb-1 mt-4"><code>gap</code>: default, <code>{"{2}"}</code>, <code>"0.25rem"</code></p>

                            <Frame>
                                <Stack>
                                    {tags}
                                </Stack>
                            </Frame>

                            <Frame>
                                <Stack gap={2}>
                                    {tags}
                                </Stack>
                            </Frame>

                            <Frame>
                                <Stack gap="0.25rem">
                                    {tags}
                                </Stack>
                            </Frame>

                            <p className="help">
                                A number is the gap in rem, a string is a CSS value used as is.
                            </p>
                        </div>

                        <div className="column">
                            <p className="help mb-1"><code>justify</code>: where the free height goes</p>

                            {JUSTIFIES.map(option => (
                                <div key={option.label} className="mb-2">
                                    <p className="help mb-1"><code>{option.label}</code></p>

                                    <Frame height="8rem">
                                        <Stack justify={option.value}>
                                            {tags}
                                        </Stack>
                                    </Frame>
                                </div>
                            ))}
                        </div>

                        <div className="column">
                            <p className="help mb-1 mt-4">
                                <code>className="is-align-items-center"</code>: a Bulma helper wins
                                over the prop
                            </p>

                            <Frame>
                                <Stack align="flex-end" className="is-align-items-center">
                                    {tags}
                                </Stack>
                            </Frame>

                            <p className="help mb-1 mt-4">
                                <code>reverse</code>: the same stack from the bottom edge
                            </p>

                            <Frame height="8rem">
                                <Stack justify="space-between">
                                    {orderedTags}
                                </Stack>
                            </Frame>

                            <Frame height="8rem">
                                <Stack justify="space-between" reverse>
                                    {orderedTags}
                                </Stack>
                            </Frame>

                            <p className="help">
                                The first item is the lowest one and <code>justify</code> counts from
                                the bottom: <code>space-between</code> puts the free height in the
                                middle either way.
                            </p>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">Three fields and the buttons under them</p>

                            <Frame>
                                <Stack>
                                    <input className="input" placeholder="First name" />
                                    <input className="input" placeholder="Last name" />
                                    <input className="input" placeholder="Email" />

                                    <Group>
                                        <Button
                                            caption="Cancel"
                                            style={ButtonStyle.Default}
                                            onClick={() => {}}
                                        />

                                        <Button
                                            caption="Save"
                                            style={ButtonStyle.Primary}
                                            onClick={() => {}}
                                        />
                                    </Group>
                                </Stack>
                            </Frame>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                The height from a flex parent: the buttons at the bottom of a panel
                            </p>

                            <div
                                className="is-flex is-flex-direction-column"
                                style={{ border: "1px dashed #dbdbdb", padding: "4px", height: "11rem" }}
                            >
                                <Stack className="is-flex-grow-1" justify="flex-end">
                                    <p>Panel content</p>

                                    <Group>
                                        <Button
                                            caption="Cancel"
                                            style={ButtonStyle.Default}
                                            onClick={() => {}}
                                        />

                                        <Button
                                            caption="Save"
                                            style={ButtonStyle.Primary}
                                            onClick={() => {}}
                                        />
                                    </Group>
                                </Stack>
                            </div>

                            <p className="help">
                                The stack is a flex item of the frame and <code>is-flex-grow-1</code>{" "}
                                makes it fill the height of the frame — <code>justify</code> has
                                free height to push the buttons down.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default StackExamples;
