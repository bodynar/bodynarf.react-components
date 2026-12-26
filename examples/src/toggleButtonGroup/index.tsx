import { FC, useState } from "react";

import ToggleButtonGroup, { ToggleButtonGroupItem } from "@bodynarf/react.components/components/toggleButtonGroup";
import { ButtonStyle, ElementSize } from "@bodynarf/react.components";

const ALIGNMENT_ITEMS: ToggleButtonGroupItem[] = [
    { value: "left", caption: "Left", icon: { name: "text-left" } },
    { value: "center", caption: "Center", icon: { name: "text-center" } },
    { value: "right", caption: "Right", icon: { name: "text-right" } },
    { value: "justify", caption: "Justify", icon: { name: "justify" }, disabled: true, title: "Justify is disabled" }
];

const FORMAT_ITEMS: ToggleButtonGroupItem[] = [
    { value: "bold", icon: { name: "type-bold" }, title: "Bold" },
    { value: "italic", icon: { name: "type-italic" }, title: "Italic" },
    { value: "underline", icon: { name: "type-underline" }, title: "Underline" }
];

const VIEW_ITEMS: ToggleButtonGroupItem[] = [
    { value: "list", caption: "List", icon: { name: "list-ul" } },
    { value: "grid", caption: "Grid", icon: { name: "grid" } },
    { value: "table", caption: "Table", icon: { name: "table" } }
];

const ToggleButtonGroupExamples: FC = () => {
    const [view, setView] = useState("list");
    const [formats, setFormats] = useState<string[]>(["bold"]);
    const [deselectableView, setDeselectableView] = useState("grid");
    const [groupDisabled, setGroupDisabled] = useState(false);
    const [runtimeMode, setRuntimeMode] = useState<"single" | "multiple">("single");

    const onViewChange = (value: string): void => {
        setView(value);
    };

    const onFormatsChange = (value: string[]): void => {
        setFormats(value);
    };

    const onDeselectableViewChange = (value: string): void => {
        setDeselectableView(value);
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Toggle Button Group</h1>

                <p className="block help">
                    Group of attached toggle buttons.
                    <code> mode=&quot;single&quot; </code> gives radio behavior (one active button),
                    <code> mode=&quot;multiple&quot; </code> gives checkbox behavior (independent toggles). The type of <code>value</code>,{" "}
                    <code>defaultValue</code> and <code>onChange</code> follows <code>mode</code>.
                </p>

                {/* Single mode */}
                <div className="box">
                    <p className="subtitle is-5">Single mode (radio)</p>
                    <ToggleButtonGroup
                        mode="single"

                        items={ALIGNMENT_ITEMS}
                        defaultValue="center"

                        ariaLabel="Text alignment"
                        onChange={(value) => console.log("alignment:", value)}
                    />
                    <p className="help mt-2">
                        The group reports <code>role=&quot;radiogroup&quot;</code>, every button <code>role=&quot;radio&quot;</code> with{" "}
                        <code>aria-checked</code>. Clicking an active button does not deselect it (until <code>deselectable</code> is set);{" "}
                        <code>onChange</code> receives a single string.
                    </p>
                </div>

                {/* Deselectable */}
                <div className="box">
                    <p className="subtitle is-5">Deselectable (single mode)</p>
                    <ToggleButtonGroup
                        mode="single"

                        items={ALIGNMENT_ITEMS}
                        defaultValue="center"

                        deselectable
                    />
                    <p className="help mt-2">
                        Works only in <code>mode=&quot;single&quot;</code>: a repeated click on the active button deselects it and{" "}
                        <code>onChange</code> receives an empty string, like an empty array in the multiple mode.
                    </p>

                    <div className="mt-4">
                        <ToggleButtonGroup
                            mode="single"

                            items={VIEW_ITEMS}
                            value={deselectableView}
                            onChange={onDeselectableViewChange}

                            deselectable

                            style={ButtonStyle.Primary}
                        />
                    </div>
                    <p className="help mt-2">
                        Controlled: an empty <code>value</code> means that nothing is selected. Selected view:{" "}
                        <code>{deselectableView === "" ? "none" : deselectableView}</code>
                    </p>
                </div>

                {/* Keyboard */}
                <div className="box">
                    <p className="subtitle is-5">Keyboard navigation</p>
                    <p className="help">
                        The group is a single stop in the Tab order. Focus a group and use the arrow keys,
                        <code>Home</code> and <code>End</code>: disabled buttons are skipped. In <code>mode=&quot;single&quot;</code> the
                        button the focus has moved to gets selected, in <code>mode=&quot;multiple&quot;</code> only the focus moves — press
                        Space or Enter to toggle.
                    </p>

                    <ToggleButtonGroup
                        mode="single"

                        items={ALIGNMENT_ITEMS}
                        defaultValue="left"
                    />
                    <p className="help mt-2">
                        <code>Left</code> / <code>Right</code> in a horizontal group; <code>Justify</code> is disabled and is skipped.
                    </p>

                    <div className="mt-4">
                        <ToggleButtonGroup
                            mode="multiple"

                            items={FORMAT_ITEMS}
                            defaultValue={["italic"]}

                            vertical
                        />
                    </div>
                    <p className="help mt-2">
                        <code>Up</code> / <code>Down</code> in a vertical group.
                    </p>
                </div>

                {/* Mode chosen at runtime */}
                <div className="box">
                    <p className="subtitle is-5">Mode chosen at runtime</p>
                    <div className="field">
                        <label className="checkbox">
                            <input
                                type="checkbox"
                                checked={runtimeMode === "multiple"}
                                onChange={(e) => setRuntimeMode(e.target.checked ? "multiple" : "single")}
                            />{" "}
                            <code>mode=&quot;multiple&quot;</code>
                        </label>
                    </div>

                    <ToggleButtonGroup
                        mode={runtimeMode}

                        items={VIEW_ITEMS}
                    />
                    <p className="help mt-2">
                        When <code>mode</code> is not a literal, the group takes no <code>value</code>, <code>defaultValue</code> and{" "}
                        <code>onChange</code>: their types depend on the mode.
                    </p>
                </div>

                {/* Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Disabled group</p>

                    <div className="field">
                        <label className="checkbox">
                            <input type="checkbox" checked={groupDisabled} onChange={(e) => setGroupDisabled(e.target.checked)} /> Disabled
                            (<code>disabled</code>)
                        </label>
                    </div>

                    <ToggleButtonGroup
                        mode="multiple"

                        items={FORMAT_ITEMS}
                        defaultValue={["bold"]}

                        disabled={groupDisabled}
                    />
                    <p className="help mt-2">
                        With <code>disabled</code> every button is disabled and the group is left out of the Tab order; the selection is
                        kept.
                    </p>
                </div>

                {/* Multiple mode */}
                <div className="box">
                    <p className="subtitle is-5">Multiple mode (checkbox)</p>
                    <ToggleButtonGroup
                        mode="multiple"

                        items={FORMAT_ITEMS}
                        defaultValue={["italic"]}

                        style={ButtonStyle.Link}
                        onChange={(value) => console.log("formats:", value)}
                    />
                    <p className="help mt-2">
                        The group reports <code>role=&quot;group&quot;</code>, every button <code>aria-pressed</code>. Every button toggles
                        independently; <code>onChange</code> receives an array of strings.
                    </p>
                </div>

                {/* Vertical */}
                <div className="box">
                    <p className="subtitle is-5">Vertical layout</p>
                    <div className="columns">
                        <div className="column is-narrow">
                            <ToggleButtonGroup
                                mode="single"

                                items={VIEW_ITEMS}
                                defaultValue="grid"

                                vertical
                                outlined
                                rounded
                                size={ElementSize.Medium}
                                style={ButtonStyle.Success}
                            />
                        </div>
                        <div className="column is-narrow">
                            <ToggleButtonGroup
                                mode="single"

                                items={[VIEW_ITEMS[2] ?? VIEW_ITEMS[0]]}
                                defaultValue="table"

                                vertical
                                rounded
                            />
                        </div>
                    </div>
                    <p className="help">
                        A vertical group is an attached column: the borders of the buttons collapse, only the corners between the buttons
                        are square. A single button of a <code>rounded</code> group is rounded on all four corners.
                    </p>
                </div>

                {/* Controlled */}
                <div className="box">
                    <p className="subtitle is-5">Controlled value</p>
                    <ToggleButtonGroup
                        mode="single"

                        items={VIEW_ITEMS}
                        value={view}
                        onChange={onViewChange}

                        style={ButtonStyle.Info}
                    />
                    <p className="help mt-2">
                        Selected view: <code>{view}</code>
                    </p>

                    <div className="mt-4">
                        <ToggleButtonGroup
                            mode="multiple"

                            items={FORMAT_ITEMS}
                            value={formats}
                            onChange={onFormatsChange}

                            style={ButtonStyle.Warning}
                        />
                    </div>
                    <p className="help mt-2">
                        Selected formats: <code>{formats.length > 0 ? formats.join(", ") : "none"}</code>
                    </p>
                </div>
            </div>
        </section>
    );
};

export default ToggleButtonGroupExamples;
