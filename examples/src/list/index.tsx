import { CSSProperties, FC, useState } from "react";

import List from "@bodynarf/react.components/components/list";
import { ElementIcon, ElementSize, ListType } from "@bodynarf/react.components";

const TYPES: Array<ListType> = ["unordered", "ordered"];

const SIZES: Array<{ label: string; value: ElementSize | undefined }> = [
    { label: "default", value: undefined },
    { label: "small", value: ElementSize.Small },
    { label: "medium", value: ElementSize.Medium },
    { label: "large", value: ElementSize.Large }
];

const ICONS: Array<{ label: string; value: ElementIcon | undefined }> = [
    { label: "none", value: undefined },
    { label: "check-circle", value: { name: "check-circle" } },
    { label: "arrow-right", value: { name: "arrow-right" } },
    { label: "star-fill, colored", value: { name: "star-fill", className: "has-text-warning" } },
    { label: "check-circle, large", value: { name: "check-circle", size: ElementSize.Large } }
];

const LIST_STYLE_TYPES: Array<{ label: string; value: CSSProperties["listStyleType"] | undefined }> = [
    { label: "default", value: undefined },
    { label: "circle", value: "circle" },
    { label: "square", value: "square" },
    { label: "lower-alpha", value: "lower-alpha" },
    { label: "lower-roman", value: "lower-roman" },
    { label: "none", value: "none" }
];

const STEPS: Array<string> = [
    "Clone or download the repository",
    "Install the dependencies",
    "Start the development server",
    "Run the checks and fix everything they report before pushing the branch and opening a pull request"
];

const CHECK_ICON: ElementIcon = { name: "check-circle-fill", className: "has-text-success" };

const INSTALL: Array<string> = [
    "Install the package",
    "Import the components you need and the stylesheet once, at the entry point of the application, then start with the smallest one",
    "Done"
];

/** Items composed of the List sub-component */
const Steps: FC<{ items: Array<string> }> = ({ items }) => items.map((item) => <List.Item key={item}>{item}</List.Item>);

const ListExamples: FC = () => {
    const [typeIndex, setTypeIndex] = useState(0);
    const [sizeIndex, setSizeIndex] = useState(0);
    const [iconIndex, setIconIndex] = useState(0);
    const [styleIndex, setStyleIndex] = useState(0);
    const [center, setCenter] = useState(false);
    const [withPadding, setWithPadding] = useState(false);
    const [reversed, setReversed] = useState(false);
    const [spacing, setSpacing] = useState<number | undefined>(undefined);
    const [start, setStart] = useState<number | undefined>(undefined);
    const [title, setTitle] = useState("Steps");
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);

    const isOrdered = TYPES[typeIndex] === "ordered";
    const hasIcon = ICONS[iconIndex].value !== undefined;

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">List</h1>

                        <p className="block help">
                            A plain <code>ul</code> / <code>ol</code> styled by the Bulma <code>content</code> class, as a compound
                            component: <code>List</code> + <code>List.Item</code>. An optional icon replaces the markers. Everything on this
                            page configures the list in the box below.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <div className="field">
                                <label className="label">
                                    Type (<code>type</code>)
                                </label>
                                <div className="buttons">
                                    {TYPES.map((t, index) => (
                                        <button
                                            key={t}
                                            type="button"
                                            className={`button is-small ${typeIndex === index ? "is-primary" : ""}`}
                                            onClick={() => setTypeIndex(index)}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    <code>unordered</code> is a <code>ul</code> with bullets, <code>ordered</code> is an <code>ol</code>{" "}
                                    with numbers.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">
                                    Size (<code>size</code>)
                                </label>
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
                                    The size modifiers of the Bulma <code>content</code> class: <code>is-small</code>,<code>is-medium</code>{" "}
                                    and <code>is-large</code>. The icon grows with the list.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">
                                    Icon (<code>icon</code>)
                                </label>
                                <div className="buttons">
                                    {ICONS.map((i, index) => (
                                        <button
                                            key={i.label}
                                            type="button"
                                            className={`button is-small ${iconIndex === index ? "is-primary" : ""}`}
                                            onClick={() => setIconIndex(index)}
                                        >
                                            {i.label}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    Replaces the marker of every item. <code>icon.size</code> sets the icon size — the size of the list by
                                    default, <code>check-circle, large</code> fixes it.
                                    <code>icon.className</code> adds classes to the icon: the colored star uses the Bulma{" "}
                                    <code>has-text-warning</code>.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">
                                    Marker type (<code>listStyleType</code>)
                                </label>
                                <div className="buttons">
                                    {LIST_STYLE_TYPES.map((s, index) => (
                                        <button
                                            key={s.label}
                                            type="button"
                                            className={`button is-small ${styleIndex === index ? "is-primary" : ""}`}
                                            disabled={hasIcon}
                                            onClick={() => setStyleIndex(index)}
                                        >
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    Any CSS <code>list-style-type</code> value. Works without an icon only
                                    {hasIcon ? (
                                        <>
                                            {" "}
                                            — pick <code>none</code> in the icon group to try it.
                                        </>
                                    ) : (
                                        "."
                                    )}
                                </p>
                            </div>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={center}
                                            disabled={!hasIcon}
                                            onChange={(e) => setCenter(e.target.checked)}
                                        />{" "}
                                        Center with icon (<code>center</code>)
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="checkbox">
                                        <input type="checkbox" checked={withPadding} onChange={(e) => setWithPadding(e.target.checked)} />{" "}
                                        Extra indent (<code>withPadding</code>)
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={reversed}
                                            disabled={!isOrdered}
                                            onChange={(e) => setReversed(e.target.checked)}
                                        />{" "}
                                        Backwards (<code>reversed</code>)
                                    </label>
                                </div>
                            </div>
                            <p className="help mb-3">
                                By default the icon sits on the first line of its item, <code>center</code> centers it against the whole
                                item — compare the item of two lines. It works with an icon only
                                {hasIcon ? "." : " — pick one in the icon group above."}
                            </p>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="is-flex is-align-items-center">
                                        <span className="mr-2">
                                            spacing (<code>spacing</code>), px
                                        </span>
                                        <input
                                            className="input is-small"
                                            style={{ width: "4rem" }}
                                            type="number"
                                            min={0}
                                            value={spacing ?? ""}
                                            placeholder="0.25em"
                                            onChange={(e) => setSpacing(e.target.value === "" ? undefined : Number(e.target.value))}
                                        />
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="is-flex is-align-items-center">
                                        <span className="mr-2">
                                            start (<code>start</code>)
                                        </span>
                                        <input
                                            className="input is-small"
                                            style={{ width: "4rem" }}
                                            type="number"
                                            min={0}
                                            value={start ?? ""}
                                            placeholder="1"
                                            disabled={!isOrdered}
                                            onChange={(e) => setStart(e.target.value === "" ? undefined : Number(e.target.value))}
                                        />
                                    </label>
                                </div>
                            </div>
                            <p className="help mb-3">
                                Empty — the default value. A number is a pixel value, a string is used as is:
                                <code>spacing=&quot;0.75em&quot;</code> in the variants below. <code>start</code> and <code>reversed</code>{" "}
                                apply to an ordered list only
                                {isOrdered ? "." : " — switch the type to use them."}
                            </p>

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
                                    <input type="checkbox" checked={tinted} onChange={(e) => setTinted(e.target.checked)} /> Extra class (
                                    <code>className</code>): <code>has-background-info-light p-3</code>
                                </label>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input type="checkbox" checked={tagged} onChange={(e) => setTagged(e.target.checked)} /> Data attribute
                                    (<code>data</code>): <code>data-demo=&quot;steps&quot;</code>
                                </label>
                            </div>
                        </div>

                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <List
                                type={TYPES[typeIndex]}
                                size={SIZES[sizeIndex].value}
                                icon={ICONS[iconIndex].value}
                                listStyleType={LIST_STYLE_TYPES[styleIndex].value}
                                center={center}
                                withPadding={withPadding}
                                spacing={spacing}
                                start={start}
                                reversed={reversed}
                                title={title}
                                className={tinted ? "has-background-info-light p-3" : undefined}
                                data={tagged ? { "data-demo": "steps" } : undefined}
                            >
                                <Steps items={STEPS} />

                                <List.Item icon={{ name: "github" }} title="A List.Item with its own icon">
                                    Open the pull request on GitHub
                                </List.Item>
                            </List>

                            <p className="help">
                                A Bulma block: while another element follows the list, it keeps a 1.5rem margin below it. Hover the list to
                                see the <code>title</code>. The last item has its own <code>icon</code> (<code>{'{ name: "github" }'}</code>
                                ) — it wins over the icon of the list. In a list without an icon the item shows the icon instead of its
                                marker; in an ordered list it keeps its place in the numbering.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">icon, spacing=&quot;0.75em&quot;: the icon stays on the first line</p>
                            <List icon={CHECK_ICON} spacing="0.75em">
                                <Steps items={INSTALL} />
                            </List>

                            <p className="help mb-1 mt-4">
                                icon, spacing=&quot;0.75em&quot;, center: the icon against the middle of the item
                            </p>
                            <List icon={CHECK_ICON} center spacing="0.75em">
                                <Steps items={INSTALL} />
                            </List>
                        </div>

                        <div className="column">
                            <p className="help mb-1">type=&quot;ordered&quot;, start=&quot;5&quot;</p>
                            <List type="ordered" start={5}>
                                <List.Item>This is item #5</List.Item>
                                <List.Item>This is item #6</List.Item>
                            </List>

                            <p className="help mb-1 mt-4">type=&quot;ordered&quot;, reversed, List.Item value</p>
                            <List type="ordered" reversed>
                                <List.Item>Release — the last of the three</List.Item>
                                <List.Item value={10}>Beta — its own value, 10</List.Item>
                                <List.Item>Alpha — continues from the value above</List.Item>
                            </List>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">Nested lists: icon, withPadding</p>
                            <List withPadding icon={{ name: "arrow-right-short" }}>
                                <List.Item>First item</List.Item>
                                <List.Item>
                                    Item with a nested list
                                    <List withPadding icon={{ name: "dash" }}>
                                        <List.Item>Nested item</List.Item>
                                        <List.Item>Nested item</List.Item>
                                    </List>
                                </List.Item>
                                <List.Item>Last item</List.Item>
                            </List>
                        </div>

                        <div className="column">
                            <p className="help mb-1">Nested lists: markers, listStyleType</p>
                            <List>
                                <List.Item>First item</List.Item>
                                <List.Item>
                                    Item with a nested list
                                    <List type="ordered" listStyleType="lower-alpha">
                                        <List.Item>Nested item</List.Item>
                                        <List.Item>Nested item</List.Item>
                                    </List>
                                </List.Item>
                                <List.Item>Last item</List.Item>
                            </List>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ListExamples;
