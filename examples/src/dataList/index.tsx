import { FC, useState } from "react";

import DataList from "@bodynarf/react.components/components/dataList";
import { DataListOrientation, ElementSize } from "@bodynarf/react.components";

const SIZES: Array<{ label: string; value: ElementSize | undefined }> = [
    { label: "default", value: undefined },
    { label: "small", value: ElementSize.Small },
    { label: "medium", value: ElementSize.Medium },
    { label: "large", value: ElementSize.Large }
];

const ORIENTATIONS: Array<DataListOrientation> = ["horizontal", "vertical"];

const ACCOUNT: Array<{ label: string; value: string }> = [
    { label: "Email", value: "john.doe@example.com" },
    { label: "Name", value: "John Doe" },
    { label: "Role", value: "Administrator" },
    { label: "Last sign-in", value: "2 hours ago" }
];

const ACTIVITY: Array<{ label: string; value: string }> = [
    { label: "Tasks", value: "128" },
    { label: "Done", value: "96" },
    { label: "Overdue", value: "3" }
];

/** Pairs composed of the DataList sub-components */
const Rows: FC<{ items: Array<{ label: string; value: string }> }> = ({ items }) =>
    items.map((row) => (
        <DataList.Item key={row.label}>
            <DataList.Label>{row.label}</DataList.Label>
            <DataList.Value>{row.value}</DataList.Value>
        </DataList.Item>
    ));

const DataListExamples: FC = () => {
    const [sizeIndex, setSizeIndex] = useState(0);
    const [orientationIndex, setOrientationIndex] = useState(0);
    const [withDivider, setWithDivider] = useState(false);
    const [reverse, setReverse] = useState(false);
    const [gap, setGap] = useState<number | undefined>(undefined);
    const [labelWidth, setLabelWidth] = useState<number | undefined>(undefined);
    const [title, setTitle] = useState("Account");
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Data List</h1>

                        <p className="block help">
                            A list of «label — value» pairs on a definition list styled by the Bulma <code>content</code> class. Everything
                            on this page configures the list in the box below.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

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
                                    and <code>is-large</code>.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">
                                    Orientation (<code>orientation</code>)
                                </label>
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
                            </div>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="checkbox">
                                        <input type="checkbox" checked={withDivider} onChange={(e) => setWithDivider(e.target.checked)} />{" "}
                                        Dividers (<code>withDivider</code>)
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="checkbox">
                                        <input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} /> Value
                                        first (<code>reverse</code>)
                                    </label>
                                </div>
                            </div>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="is-flex is-align-items-center">
                                        <span className="mr-2">
                                            gap (<code>gap</code>), px
                                        </span>
                                        <input
                                            className="input is-small"
                                            style={{ width: "4rem" }}
                                            type="number"
                                            min={0}
                                            value={gap ?? ""}
                                            placeholder="1em"
                                            onChange={(e) => setGap(e.target.value === "" ? undefined : Number(e.target.value))}
                                        />
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="is-flex is-align-items-center">
                                        <span className="mr-2">
                                            label width (<code>labelWidth</code>), px
                                        </span>
                                        <input
                                            className="input is-small"
                                            style={{ width: "4rem" }}
                                            type="number"
                                            min={0}
                                            value={labelWidth ?? ""}
                                            placeholder="6rem"
                                            onChange={(e) => setLabelWidth(e.target.value === "" ? undefined : Number(e.target.value))}
                                        />
                                    </label>
                                </div>
                            </div>
                            <p className="help">
                                Empty — the default value. A number is a pixel value, a string is used as is:
                                <code>gap=&quot;1.5em&quot;</code> in the variants below. <code>labelWidth</code> is the minimal width of
                                the label in the horizontal orientation; in the vertical one the label has no minimal width.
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
                                    (<code>data</code>): <code>data-demo=&quot;account&quot;</code>
                                </label>
                            </div>
                        </div>

                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <DataList
                                size={SIZES[sizeIndex].value}
                                orientation={ORIENTATIONS[orientationIndex]}
                                withDivider={withDivider}
                                reverse={reverse}
                                gap={gap}
                                labelWidth={labelWidth}
                                title={title}
                                className={tinted ? "has-background-info-light p-3" : undefined}
                                data={tagged ? { "data-demo": "account" } : undefined}
                            >
                                <Rows items={ACCOUNT} />
                            </DataList>

                            <p className="help">
                                A Bulma block: while another element follows the list, it keeps a 1.5rem margin below it. Hover the list to
                                see the <code>title</code>.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">withDivider, gap=&quot;1.5em&quot;</p>
                            <DataList withDivider gap="1.5em">
                                <Rows items={ACCOUNT} />
                            </DataList>
                        </div>

                        <div className="column">
                            <p className="help mb-1">orientation=&quot;vertical&quot;, size small</p>
                            <DataList orientation="vertical" size={ElementSize.Small} withDivider>
                                <Rows items={ACCOUNT} />
                            </DataList>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">
                                orientation=&quot;vertical&quot;, labelWidth=&quot;12rem&quot;, in a container of 9rem
                            </p>
                            <div style={{ width: "9rem" }}>
                                <DataList orientation="vertical" labelWidth="12rem">
                                    <Rows items={ACTIVITY} />
                                </DataList>
                            </div>
                            <p className="help">The label wider than the container does not push the list out of it.</p>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                The space between the label and the value (<code>--bbr-data-list-label-gap</code>): <code>4em</code>
                            </p>
                            <DataList className="bbr-demo-label-gap">
                                <Rows items={ACTIVITY} />
                            </DataList>
                            <p className="help">
                                The space between the label and the value is two sizes of the text by default, the same with{" "}
                                <code>reverse</code>. A class that sets <code>--bbr-data-list-label-gap</code> changes it in both layouts;
                                here it is <code>4em</code>. A number in <code>gap</code> is the distance between the rows, not this one.
                            </p>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">reverse</p>
                            <DataList reverse>
                                <Rows items={ACTIVITY} />
                            </DataList>
                        </div>

                        <div className="column">
                            <p className="help mb-1">labelWidth=&quot;5rem&quot;, rich values</p>
                            <DataList labelWidth="5rem">
                                <DataList.Item>
                                    <DataList.Label>Version</DataList.Label>
                                    <DataList.Value>
                                        <strong>v1.17.0</strong>
                                    </DataList.Value>
                                </DataList.Item>

                                <DataList.Item>
                                    <DataList.Label>Docs</DataList.Label>
                                    <DataList.Value>
                                        <a href="#/dataList">DataList reference</a>
                                    </DataList.Value>
                                </DataList.Item>

                                <DataList.Item>
                                    <DataList.Label>Install</DataList.Label>
                                    <DataList.Value>
                                        <code>npm i @bodynarf/react.components</code>
                                    </DataList.Value>
                                </DataList.Item>
                            </DataList>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DataListExamples;
