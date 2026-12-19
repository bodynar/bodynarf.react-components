import { FC, useState } from "react";

import SplitButton from "@bodynarf/react.components/components/splitButton";
import { ButtonStyle, ElementSize, SplitButtonAction } from "@bodynarf/react.components";

const saveActions = (log: (caption: string) => void): [SplitButtonAction, ...SplitButtonAction[]] => [
    { id: "save", caption: "Save", onClick: () => log("Save") },
    { id: "save-draft", caption: "Save as Draft", onClick: () => log("Save as Draft") },
    { id: "publish", caption: "Publish", onClick: () => log("Publish") }
];

const actionsWithIcons = (log: (caption: string) => void): [SplitButtonAction, ...SplitButtonAction[]] => [
    { id: "edit", caption: "Edit", icon: { name: "pencil" }, onClick: () => log("Edit") },
    { id: "copy", caption: "Copy", icon: { name: "copy" }, onClick: () => log("Copy") },
    { id: "delete", caption: "Delete", icon: { name: "trash" }, onClick: () => log("Delete"), disabled: true }
];

const exportActions = (log: (caption: string) => void): [SplitButtonAction, ...SplitButtonAction[]] => [
    { id: "csv", caption: "Export as CSV", onClick: () => log("Export CSV") },
    { id: "xlsx", caption: "Export as XLSX", onClick: () => log("Export XLSX") },
    { id: "pdf", caption: "Export as PDF", onClick: () => log("Export PDF") }
];

const SplitButtonExamples: FC = () => {
    const [lastAction, setLastAction] = useState("none");
    const [locked, setLocked] = useState(false);
    const [toggleLabel, setToggleLabel] = useState("More save options");

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">SplitButton</h1>

                <p className="block help">
                    The dropdown is rendered through the DropdownMenu component: it opens upward automatically when there is no space below.
                    The <code>caption</code> names the main button, so the toggle takes its accessible name from <code>toggleLabel</code> or{" "}
                    <code>title</code>. Last action: <strong>{lastAction}</strong>.
                </p>

                {/* Toggle label */}
                <div className="box">
                    <p className="subtitle is-5">Toggle label</p>
                    <p className="help">
                        Without <code>style</code> the buttons are primary; the first one sets no style.
                    </p>
                    <div className="is-flex is-flex-wrap-wrap" style={{ columnGap: "1rem", rowGap: "0.75rem" }}>
                        <SplitButton
                            caption="Save"
                            toggleLabel={toggleLabel}
                            actions={saveActions(setLastAction)}
                            onClick={() => setLastAction("Save (primary)")}
                        />
                        <SplitButton
                            style={ButtonStyle.Info}
                            caption="Export"
                            title="Export options"
                            actions={exportActions(setLastAction)}
                            onClick={() => setLastAction("Export (primary)")}
                        />
                    </div>
                    <div className="field mt-4">
                        <label className="label">
                            Accessible name of the toggle (<code>toggleLabel</code>)
                        </label>
                        <div className="control" style={{ width: "16rem" }}>
                            <input
                                className="input is-small"
                                type="text"
                                value={toggleLabel}
                                onChange={(e) => setToggleLabel(e.target.value)}
                            />
                        </div>
                        <p className="help">
                            A screen reader announces it for the toggle of the first split button. The second one has no{" "}
                            <code>toggleLabel</code>: its <code>title</code> names the toggle and shows a tooltip over the whole button.
                            Without both the toggle has no accessible name and the console warns in development.
                        </p>
                    </div>
                </div>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <SplitButton
                        style={ButtonStyle.Primary}
                        caption="Save"
                        toggleLabel="More save options"
                        actions={saveActions(setLastAction)}
                        onClick={() => setLastAction("Save (primary)")}
                    />
                </div>

                {/* With icons in dropdown */}
                <div className="box">
                    <p className="subtitle is-5">Actions with Icons</p>
                    <SplitButton
                        style={ButtonStyle.Info}
                        caption="Actions"
                        toggleLabel="More actions"
                        actions={actionsWithIcons(setLastAction)}
                        onClick={() => setLastAction("Default action")}
                    />
                </div>

                {/* Export button */}
                <div className="box">
                    <p className="subtitle is-5">Export Button</p>
                    <SplitButton
                        style={ButtonStyle.Success}
                        caption="Export"
                        icon={{ name: "download" }}
                        toggleLabel="Export options"
                        actions={exportActions(setLastAction)}
                        onClick={() => setLastAction("Export (primary)")}
                    />
                </div>

                {/* Keep open on outside click */}
                <div className="box">
                    <p className="subtitle is-5">Keep Open on Outside Click</p>
                    <p className="help mb-3">
                        <code>hideOnOuterClick=false</code> — the dropdown stays open when clicking outside of it.
                    </p>
                    <SplitButton
                        style={ButtonStyle.Primary}
                        caption="Save"
                        toggleLabel="More save options"
                        hideOnOuterClick={false}
                        actions={saveActions(setLastAction)}
                        onClick={() => setLastAction("Save (primary)")}
                    />
                </div>

                {/* Styles */}
                <div className="box">
                    <p className="subtitle is-5">Styles</p>
                    <div className="buttons">
                        {(
                            [
                                ButtonStyle.Default,
                                ButtonStyle.Primary,
                                ButtonStyle.Info,
                                ButtonStyle.Success,
                                ButtonStyle.Warning,
                                ButtonStyle.Danger
                            ] as ButtonStyle[]
                        ).map((style) => (
                            <SplitButton
                                key={style}
                                style={style}
                                caption={style}
                                toggleLabel={`More ${style} options`}
                                actions={
                                    [
                                        { id: "a1", caption: "Option 1", onClick: () => setLastAction(`${style}: Option 1`) },
                                        { id: "a2", caption: "Option 2", onClick: () => setLastAction(`${style}: Option 2`) }
                                    ] as [SplitButtonAction, ...SplitButtonAction[]]
                                }
                                onClick={() => setLastAction(`${style} (primary)`)}
                            />
                        ))}
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="buttons">
                        {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map((size) => (
                            <SplitButton
                                key={size}
                                style={ButtonStyle.Primary}
                                caption={size}
                                size={size}
                                toggleLabel="More options"
                                actions={
                                    [{ id: "a1", caption: "Option 1", onClick: () => setLastAction(`${size}: Option 1`) }] as [
                                        SplitButtonAction,
                                        ...SplitButtonAction[]
                                    ]
                                }
                                onClick={() => setLastAction(`${size} (primary)`)}
                            />
                        ))}
                    </div>
                </div>

                {/* Modifiers */}
                <div className="box">
                    <p className="subtitle is-5">Modifiers</p>
                    <div className="buttons">
                        <SplitButton
                            style={ButtonStyle.Primary}
                            caption="Outlined"
                            toggleLabel="More save options"
                            outlined
                            actions={saveActions(setLastAction)}
                            onClick={() => setLastAction("Outlined (primary)")}
                        />
                        <SplitButton
                            style={ButtonStyle.Primary}
                            caption="Rounded"
                            toggleLabel="More save options"
                            rounded
                            actions={saveActions(setLastAction)}
                            onClick={() => setLastAction("Rounded (primary)")}
                        />
                        <SplitButton
                            style={ButtonStyle.Primary}
                            caption="Light"
                            toggleLabel="More save options"
                            light
                            actions={saveActions(setLastAction)}
                            onClick={() => setLastAction("Light (primary)")}
                        />
                        <SplitButton
                            style={ButtonStyle.Primary}
                            caption="Loading"
                            toggleLabel="More save options"
                            isLoading
                            actions={saveActions(setLastAction)}
                            onClick={() => setLastAction("Loading (primary)")}
                        />
                        <SplitButton
                            style={ButtonStyle.Primary}
                            caption="Disabled"
                            toggleLabel="More save options"
                            disabled
                            actions={saveActions(setLastAction)}
                            onClick={() => setLastAction("Disabled (primary)")}
                        />
                    </div>
                </div>

                {/* Disabled while the menu is open */}
                <div className="box">
                    <p className="subtitle is-5">Disabled While Open</p>
                    <p className="help mb-4">
                        Open the menu, then set <code>disabled</code>: the menu closes and stays closed after the prop is removed.{" "}
                        <code>isLoading</code> locks the menu the same way. Last action: <strong>{lastAction}</strong>
                    </p>
                    <div className="is-flex is-align-items-center" style={{ gap: "1.5rem", flexWrap: "wrap" }}>
                        <label className="checkbox">
                            <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} /> <code>disabled</code>
                        </label>
                        <SplitButton
                            style={ButtonStyle.Primary}
                            caption="Save"
                            toggleLabel="More save options"
                            disabled={locked}
                            actions={saveActions(setLastAction)}
                            onClick={() => setLastAction("Save (primary)")}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SplitButtonExamples;
