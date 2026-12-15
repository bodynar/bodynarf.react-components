import { FC, ReactNode, useState } from "react";

import Toolbar from "@bodynarf/react.components/components/toolbar";
import Button from "@bodynarf/react.components/components/button";
import Text from "@bodynarf/react.components/components/primitives/text";
import ToggleButtonGroup, { ToggleButtonGroupItem } from "@bodynarf/react.components/components/toggleButtonGroup";
import { ButtonStyle, ElementColor, ElementSize, LayoutElement, ToolbarOrientation, ToolbarVariant } from "@bodynarf/react.components";


const SIZES: Array<{ label: string; value: ElementSize | undefined }> = [
    { label: "default", value: undefined },
    { label: "small", value: ElementSize.Small },
    { label: "medium", value: ElementSize.Medium },
    { label: "large", value: ElementSize.Large },
];

const ORIENTATIONS: Array<{ label: string; value: ToolbarOrientation }> = [
    { label: "horizontal", value: "horizontal" },
    { label: "vertical", value: "vertical" },
];

const VARIANTS: Array<{ label: string; value: ToolbarVariant }> = [
    { label: "default", value: "default" },
    { label: "boxed", value: "boxed" },
];

const ALIGNS: Array<{ label: string; value: LayoutElement["align"] }> = [
    { label: "default", value: undefined },
    { label: "center", value: "center" },
    { label: "flex-start", value: "flex-start" },
    { label: "flex-end", value: "flex-end" },
    { label: "stretch", value: "stretch" },
];

const GAPS: Array<{ label: string; value: LayoutElement["gap"] }> = [
    { label: "of size", value: undefined },
    { label: "0", value: 0 },
    { label: "1", value: 1 },
    { label: "2rem", value: "2rem" },
];

const JUSTIFIES: Array<{ label: string; value: LayoutElement["justify"] }> = [
    { label: "default", value: undefined },
    { label: "center", value: "center" },
    { label: "flex-end", value: "flex-end" },
    { label: "space-between", value: "space-between" },
];

/** Row of small buttons that picks one value of `options` */
const OptionButtons = <T,>({ options, index, onChange }: {
    options: Array<{ label: string; value: T }>;
    index: number;
    onChange: (index: number) => void;
}) => (
        <div className="buttons">
            {options.map((option, optionIndex) => (
                <button
                    key={option.label}
                    type="button"
                    className={`button is-small ${index === optionIndex ? "is-primary" : ""}`}
                    onClick={() => onChange(optionIndex)}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );

const FORMAT_ITEMS: ToggleButtonGroupItem[] = [
    { value: "bold", icon: { name: "type-bold" }, title: "Bold" },
    { value: "italic", icon: { name: "type-italic" }, title: "Italic" },
    { value: "underline", icon: { name: "type-underline" }, title: "Underline" },
];

const ALIGN_ITEMS: ToggleButtonGroupItem[] = [
    { value: "left", icon: { name: "text-left" }, title: "Align left" },
    { value: "center", icon: { name: "text-center" }, title: "Align center" },
    { value: "right", icon: { name: "text-right" }, title: "Align right" },
];

const VIEW_ITEMS: ToggleButtonGroupItem[] = [
    { value: "list", caption: "List", icon: { name: "list-ul" } },
    { value: "grid", caption: "Grid", icon: { name: "grid" } },
    { value: "table", caption: "Table", icon: { name: "table" } },
];

const PAGE_SIZE_ITEMS: ToggleButtonGroupItem[] = [
    { value: "10", caption: "10" },
    { value: "25", caption: "25" },
    { value: "50", caption: "50" },
];

/** Two toggle groups and a button, separated by the given divider */
const Content: FC<{ divider: ReactNode; size?: ElementSize }> = ({ divider, size }) => (
    <>
        <ToggleButtonGroup
            mode="multiple"
            items={FORMAT_ITEMS}
            defaultValue={["bold"]}
            size={size}
            outlined
        />

        {divider}

        <ToggleButtonGroup
            mode="single"
            items={ALIGN_ITEMS}
            defaultValue="left"
            size={size}
            outlined
        />

        {divider}

        <Button
            caption="Clear"
            style={ButtonStyle.Default}
            size={size}
            onClick={() => {}}
        />
    </>
);

const ToolbarExamples: FC = () => {
    const [orientationIndex, setOrientationIndex] = useState(0);
    const [sizeIndex, setSizeIndex] = useState(0);
    const [variantIndex, setVariantIndex] = useState(0);
    const [gapIndex, setGapIndex] = useState(0);
    const [alignIndex, setAlignIndex] = useState(0);
    const [justifyIndex, setJustifyIndex] = useState(0);
    const [withBorder, setWithBorder] = useState(false);
    const [withDivider, setWithDivider] = useState(true);
    const [tintedDivider, setTintedDivider] = useState(false);
    const [taggedDivider, setTaggedDivider] = useState(false);
    const [titledDivider, setTitledDivider] = useState(false);
    const [title, setTitle] = useState("Text formatting");
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);

    const size = SIZES[sizeIndex].value;

    const divider = withDivider
        ? (
            <Toolbar.Divider
                title={titledDivider ? "Divider" : undefined}
                data={taggedDivider ? { "data-demo": "divider" } : undefined}
                className={tintedDivider ? "has-background-primary" : undefined}
            />
        )
        : null;

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Toolbar</h1>

                        <p className="block help">
                            A container for controls of different kinds: a flex row (or column) with a gap
                            between the items, <code>Toolbar.Divider</code> lines between the groups and an
                            optional frame. Everything on this page configures the toolbar in the box below.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <div className="field">
                                <label className="label">Orientation (<code>orientation</code>)</label>
                                <OptionButtons
                                    options={ORIENTATIONS}
                                    index={orientationIndex}
                                    onChange={setOrientationIndex}
                                />
                                <p className="help">
                                    A vertical toolbar is as wide as its widest item; the divider lines turn
                                    across it.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Size (<code>size</code>)</label>
                                <OptionButtons
                                    options={SIZES}
                                    index={sizeIndex}
                                    onChange={setSizeIndex}
                                />
                                <p className="help">
                                    Scales the toolbar itself: the gap between the items, the text inside and
                                    the padding of a bordered or boxed toolbar. The controls keep their own{" "}
                                    <code>size</code> — here the same value is passed to them.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Variant (<code>variant</code>)</label>
                                <OptionButtons
                                    options={VARIANTS}
                                    index={variantIndex}
                                    onChange={setVariantIndex}
                                />
                                <p className="help">
                                    <code>default</code> is a bare container; <code>boxed</code> is a white
                                    surface with rounded corners and the shadow of the Bulma <code>box</code>.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Gap (<code>gap</code>)</label>
                                <OptionButtons
                                    options={GAPS}
                                    index={gapIndex}
                                    onChange={setGapIndex}
                                />
                                <p className="help">
                                    A number is the gap in rem, a string is any CSS value. Without the prop the
                                    gap comes from the toolbar <code>size</code>.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Alignment (<code>align</code>)</label>
                                <OptionButtons
                                    options={ALIGNS}
                                    index={alignIndex}
                                    onChange={setAlignIndex}
                                />
                                <p className="help">
                                    Across the row: how the items of different heights stand against each
                                    other. Visible on the tinted tall item.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Distribution (<code>justify</code>)</label>
                                <OptionButtons
                                    options={JUSTIFIES}
                                    index={justifyIndex}
                                    onChange={setJustifyIndex}
                                />
                                <p className="help">
                                    Along the row: where the items go when the toolbar is wider than they are.
                                </p>
                            </div>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={withBorder}
                                            onChange={e => setWithBorder(e.target.checked)}
                                        />
                                        {" "}Border (<code>withBorder</code>)
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={withDivider}
                                            onChange={e => setWithDivider(e.target.checked)}
                                        />
                                        {" "}Dividers (<code>Toolbar.Divider</code>)
                                    </label>
                                </div>
                            </div>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={tintedDivider}
                                            onChange={e => setTintedDivider(e.target.checked)}
                                        />
                                        {" "}Divider class: <code>has-background-primary</code>
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={taggedDivider}
                                            onChange={e => setTaggedDivider(e.target.checked)}
                                        />
                                        {" "}Divider data attribute: <code>data-demo="divider"</code>
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={titledDivider}
                                            onChange={e => setTitledDivider(e.target.checked)}
                                        />
                                        {" "}Divider title (<code>title</code>)
                                    </label>
                                </div>
                            </div>
                            <p className="help">
                                The divider takes the same base props as the toolbar: <code>className</code>,{" "}
                                <code>title</code> and <code>data</code>.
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
                                        checked={tinted}
                                        onChange={e => setTinted(e.target.checked)}
                                    />
                                    {" "}Extra class: <code>has-background-info-light p-3</code>
                                </label>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={tagged}
                                        onChange={e => setTagged(e.target.checked)}
                                    />
                                    {" "}Data attribute: <code>data-demo="formatting"</code>
                                </label>
                            </div>
                        </div>

                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <Toolbar
                                size={size}
                                variant={VARIANTS[variantIndex].value}
                                withBorder={withBorder}
                                orientation={ORIENTATIONS[orientationIndex].value}
                                gap={GAPS[gapIndex].value}
                                align={ALIGNS[alignIndex].value}
                                justify={JUSTIFIES[justifyIndex].value}
                                title={title}
                                className={tinted ? "has-background-info-light p-3" : undefined}
                                data={tagged ? { "data-demo": "formatting" } : undefined}
                            >
                                <Content
                                    size={size}
                                    divider={divider}
                                />

                                <span
                                    className="has-background-warning-light px-2 is-unselectable"
                                    style={{ height: "3.5rem", display: "inline-flex", alignItems: "center" }}
                                >
                                    Tall item
                                </span>
                            </Toolbar>

                            <p className="help">
                                The items are separated by a gap — the margins Bulma keeps under its controls
                                are reset. Bulma helpers passed in <code>className</code> (
                                <code>is-justify-content-space-between</code>, <code>p-2</code>, …) take effect.
                                Hover the toolbar to see the <code>title</code>. For screen readers the toolbar is
                                named by <code>ariaLabel</code>, or by the <code>title</code> when it is not set.
                            </p>

                            <p className="help">
                                Keyboard: <kbd>Tab</kbd> enters the toolbar once, at the control focused last or
                                at the selected one. The arrow keys move between the controls,{" "}
                                <kbd>Home</kbd> and <kbd>End</kbd> go to the edges. A toggle group keeps the
                                arrows inside itself; at its edge the focus passes to the next control.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">withBorder, size small</p>
                            <Toolbar
                                size={ElementSize.Small}
                                withBorder
                                ariaLabel="Text formatting"
                            >
                                <Content
                                    size={ElementSize.Small}
                                    divider={<Toolbar.Divider />}
                                />
                            </Toolbar>
                        </div>

                        <div className="column">
                            <p className="help mb-1">variant=&quot;boxed&quot;, size large</p>
                            <Toolbar
                                variant="boxed"
                                size={ElementSize.Large}
                                ariaLabel="Text formatting"
                            >
                                <Content
                                    size={ElementSize.Large}
                                    divider={<Toolbar.Divider />}
                                />
                            </Toolbar>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column is-4">
                            <p className="help mb-1">orientation=&quot;vertical&quot;, variant=&quot;boxed&quot;, withBorder</p>
                            <Toolbar
                                orientation="vertical"
                                variant="boxed"
                                withBorder
                                ariaLabel="Text formatting"
                            >
                                <ToggleButtonGroup
                                    mode="multiple"
                                    items={FORMAT_ITEMS}
                                    defaultValue={["bold"]}
                                    outlined
                                    vertical
                                />

                                <Toolbar.Divider />

                                <Button
                                    caption="Clear"
                                    style={ButtonStyle.Default}
                                    onClick={() => {}}
                                />
                            </Toolbar>
                        </div>

                        <div className="column is-8">
                            <p className="help mb-1">
                                A text label, a toggle group and a search field with an attached button
                                (Bulma <code>field.has-addons</code>)
                            </p>
                            <Toolbar variant="boxed" ariaLabel="Rows per page">
                                <span className="is-flex is-align-items-center">Rows per page</span>

                                <ToggleButtonGroup
                                    mode="single"
                                    items={PAGE_SIZE_ITEMS}
                                    defaultValue="25"
                                    outlined
                                />

                                <Toolbar.Divider />

                                <Text
                                    placeholder="Search"
                                    onValueChange={() => {}}
                                    addonRight={{ type: "button", caption: "Find", style: ElementColor.Primary, onClick: () => {} }}
                                />
                            </Toolbar>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">
                                Actions pushed to the right: <code>ml-auto</code> on the first of them
                            </p>
                            <Toolbar withBorder ariaLabel="View and export">
                                <ToggleButtonGroup
                                    mode="single"
                                    items={VIEW_ITEMS}
                                    defaultValue="list"
                                    outlined
                                />

                                <Button
                                    className="ml-auto"
                                    caption="Refresh"
                                    style={ButtonStyle.Default}
                                    icon={{ name: "arrow-clockwise" }}
                                    onClick={() => {}}
                                />

                                <Button
                                    caption="Export"
                                    style={ButtonStyle.Primary}
                                    onClick={() => {}}
                                />
                            </Toolbar>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ToolbarExamples;
