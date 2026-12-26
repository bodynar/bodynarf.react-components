import { FC, useState } from "react";

import SegmentedControl from "@bodynarf/react.components/components/segmentedControl";
import { ElementColor, ElementSize, SegmentedOption } from "@bodynarf/react.components";

type View = "grid" | "list" | "table";

const VIEW_OPTIONS: SegmentedOption<View>[] = [
    { value: "grid", label: "Grid", icon: "grid" },
    { value: "list", label: "List", icon: "list" },
    { value: "table", label: "Table", icon: "table" }
];

const FREQ_OPTIONS: SegmentedOption[] = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" }
];

const PRIORITY_OPTIONS: SegmentedOption[] = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High", disabled: true }
];

const SegmentedControlExamples: FC = () => {
    const [view, setView] = useState<View>("grid");
    const [freq, setFreq] = useState("weekly");
    const [priority, setPriority] = useState("medium");
    const [segColor, setSegColor] = useState<ElementColor>(ElementColor.Primary);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">SegmentedControl</h1>

                <p className="block help">
                    The control is a radio group with a single Tab stop: an arrow key moves the focus to the next enabled segment, the
                    disabled ones are skipped, and selects it at once. A segment with an empty <code>label</code> is named by its{" "}
                    <code>value</code>; the group itself is named with <code>ariaLabel</code>. The options keep their type:{" "}
                    <code>onChange</code> reports the values of <code>SegmentedOption&lt;View&gt;</code>, not <code>string</code>.
                </p>

                {/* With icons */}
                <div className="box">
                    <p className="subtitle is-5">View switcher (with icons)</p>
                    <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={setView} ariaLabel="View" />
                    <p className="help mt-2">
                        Active view: <strong>{view}</strong>
                    </p>
                </div>

                {/* Text only */}
                <div className="box">
                    <p className="subtitle is-5">Text-only options</p>
                    <SegmentedControl options={FREQ_OPTIONS} value={freq} onChange={setFreq} ariaLabel="Frequency" />
                    <p className="help mt-2">
                        Frequency: <strong>{freq}</strong>
                    </p>
                </div>

                {/* Disabled option */}
                <div className="box">
                    <p className="subtitle is-5">With disabled option</p>
                    <SegmentedControl options={PRIORITY_OPTIONS} value={priority} onChange={setPriority} ariaLabel="Priority" />
                </div>

                {/* Fully disabled */}
                <div className="box">
                    <p className="subtitle is-5">Fully disabled</p>
                    <p className="help mb-3">
                        The segments take the <code>disabled</code> opacity of Bulma, the same as a single disabled option. The hint of{" "}
                        <code>title</code> still shows over the switched off control.
                    </p>
                    <SegmentedControl
                        options={FREQ_OPTIONS}
                        value="weekly"
                        title="Frequency is locked"
                        onChange={() => {}}
                        ariaLabel="Frequency"
                        disabled
                    />
                </div>

                {/* Full width */}
                <div className="box">
                    <p className="subtitle is-5">Full width</p>
                    <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={setView} ariaLabel="View" fullWidth />
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Color variants</p>
                    <p className="help mb-3">Click to try each color, then select a segment.</p>
                    <div className="buttons mb-3">
                        {(
                            [
                                ElementColor.Primary,
                                ElementColor.Link,
                                ElementColor.Info,
                                ElementColor.Success,
                                ElementColor.Warning,
                                ElementColor.Danger
                            ] as const
                        ).map((c) => (
                            <button
                                key={c}
                                type="button"
                                className={`button is-small ${segColor === c ? "is-primary" : "is-light"}`}
                                onClick={() => setSegColor(c)}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                    <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={setView} style={segColor} ariaLabel="View" />
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="is-flex" style={{ flexDirection: "column", gap: "0.75rem" }}>
                        {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map((s) => (
                            <div key={s} className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                                <span className="has-text-grey is-size-7" style={{ width: 60 }}>
                                    {s}
                                </span>
                                <SegmentedControl options={VIEW_OPTIONS} value="grid" onChange={() => {}} size={s} ariaLabel="View" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SegmentedControlExamples;
