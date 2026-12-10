import { FC, ReactNode, useState } from "react";

import Toolbar from "@bodynarf/react.components/components/toolbar";
import Button from "@bodynarf/react.components/components/button";
import Text from "@bodynarf/react.components/components/primitives/text";
import ToggleButtonGroup, { ToggleButtonGroupItem } from "@bodynarf/react.components/components/toggleButtonGroup";
import { ButtonStyle, ElementColor, ElementSize, ToolbarOrientation, ToolbarVariant } from "@bodynarf/react.components";


const SIZES: Array<{ label: string; value: ElementSize | undefined }> = [
    { label: "default", value: undefined },
    { label: "small", value: ElementSize.Small },
    { label: "medium", value: ElementSize.Medium },
    { label: "large", value: ElementSize.Large },
];

const ORIENTATIONS: Array<ToolbarOrientation> = ["horizontal", "vertical"];

const VARIANTS: Array<ToolbarVariant> = ["default", "boxed"];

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
                                <div className="buttons">
                                    {ORIENTATIONS.map((o, index) => (
                                        <button
                                            key={o}
                                            type="button"
                                            className={`button is-small ${orientationIndex === index ? "is-primary" : ""}`}
                                            onClick={() => setOrientationIndex(index)}
                                        >
                                            {o}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    A vertical toolbar is as wide as its widest item; the divider lines turn
                                    across it.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Size (<code>size</code>)</label>
                                <div className="buttons">
                                    {SIZES.map((s, index) => (
                                        <button
                                            key={s.label}
                                            type="button"
                                            className={`button is-small ${sizeIndex === index ? "is-primary" : ""}`}
                                            onClick={() => setSizeIndex(index)}
                                        >
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    Scales the toolbar itself: the gap between the items, the text inside and
                                    the padding of a bordered or boxed toolbar. The controls keep their own{" "}
                                    <code>size</code> — here the same value is passed to them.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Variant (<code>variant</code>)</label>
                                <div className="buttons">
                                    {VARIANTS.map((v, index) => (
                                        <button
                                            key={v}
                                            type="button"
                                            className={`button is-small ${variantIndex === index ? "is-primary" : ""}`}
                                            onClick={() => setVariantIndex(index)}
                                        >
                                            {v}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    <code>default</code> is a bare container; <code>boxed</code> is a white
                                    surface with rounded corners and the shadow of the Bulma <code>box</code>.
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
                                variant={VARIANTS[variantIndex]}
                                withBorder={withBorder}
                                orientation={ORIENTATIONS[orientationIndex]}
                                title={title}
                                className={tinted ? "has-background-info-light p-3" : undefined}
                                data={tagged ? { "data-demo": "formatting" } : undefined}
                            >
                                <Content
                                    size={size}
                                    divider={divider}
                                />
                            </Toolbar>

                            <p className="help">
                                The items are separated by a gap — the margins Bulma keeps under its controls
                                are reset. Bulma helpers passed in <code>className</code> (
                                <code>is-justify-content-space-between</code>, <code>p-2</code>, …) take effect.
                                Hover the toolbar to see the <code>title</code>.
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
                            <Toolbar variant="boxed">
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
                            <Toolbar withBorder>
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
