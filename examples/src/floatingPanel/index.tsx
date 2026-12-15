import { FC, useState } from "react";

import FloatingPanel from "@bodynarf/react.components/components/floatingPanel";
import { ElementSize, FloatingPanelProps } from "@bodynarf/react.components";


const POSITIONS: Array<{ label: string; code: string; position?: FloatingPanelProps["position"] }> = [
    { label: "default", position: undefined, code: "not set" },
    { label: "top-left", position: "top-left", code: `"top-left"` },
    { label: "top-right", position: "top-right", code: `"top-right"` },
    { label: "bottom-left", position: "bottom-left", code: `"bottom-left"` },
    { label: "bottom-right", position: "bottom-right", code: `"bottom-right"` },
    { label: "top-right, px", position: { top: 96, right: 32 }, code: "{ top: 96, right: 32 }" },
    { label: "top-left, px", position: { top: 96, left: 32 }, code: "{ top: 96, left: 32 }" },
    { label: "bottom-left, px", position: { bottom: 96, left: 32 }, code: "{ bottom: 96, left: 32 }" },
    { label: "top and bottom", position: { top: 96, bottom: 32, right: 32 }, code: "{ top: 96, bottom: 32, right: 32 }" },
];

const SIZES: ElementSize[] = [ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large];

const FloatingPanelExamples: FC = () => {
    const [opened, setOpened] = useState(true);
    const [positionIndex, setPositionIndex] = useState(0);
    const [size, setSize] = useState<ElementSize>(ElementSize.Normal);
    const [withCloseButton, setWithCloseButton] = useState(false);
    const [closeLabel, setCloseLabel] = useState("Close");
    const [stackOrder, setStackOrder] = useState<number | undefined>(undefined);
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);
    const [clicks, setClicks] = useState(0);
    const [closes, setCloses] = useState(0);

    const current = POSITIONS[positionIndex];

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Floating Panel</h1>

                        <p className="block help">
                            A card with any content pinned near a screen edge. There is no overlay: the page
                            behind it stays clickable. A closed panel is not unmounted — it slides behind its
                            edge, and the text typed into it is kept.
                        </p>

                        <p className="block help">
                            The panel is rendered at the end of <code>body</code>. Opening it moves the focus
                            to the first control inside; a closed panel leaves the Tab order.{" "}
                            <kbd>Escape</kbd> calls <code>onClose</code> while the panel is the top overlay —
                            a menu or a dialog opened from the panel takes the key first. When the panel
                            closes with the focus inside it, the focus returns to the element that had it
                            before the opening.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={opened}
                                        onChange={e => setOpened(e.target.checked)}
                                    />
                                    {" "}Opened (<code>opened</code>)
                                </label>
                            </div>

                            <div className="field">
                                <label className="label">Position (<code>position</code>)</label>
                                <div className="buttons">
                                    {POSITIONS.map((p, index) => (
                                        <button
                                            key={p.label}
                                            type="button"
                                            className={`button is-small ${positionIndex === index ? "is-primary" : ""}`}
                                            onClick={() => setPositionIndex(index)}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    <code>{current.code}</code>. A corner name puts the panel{" "}
                                    <code>1.5rem</code> from both edges of the corner. An object sets the
                                    distances in pixels: without a side the panel is <code>1.5rem</code> from
                                    it; of two sides of one axis only one is applied — <code>top</code> over{" "}
                                    <code>bottom</code>, <code>left</code> over <code>right</code>.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Size — the width (<code>size</code>)</label>
                                <div className="buttons">
                                    {SIZES.map(s => (
                                        <button
                                            key={s}
                                            type="button"
                                            className={`button is-small ${size === s ? "is-primary" : ""}`}
                                            onClick={() => setSize(s)}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    <code>small</code> 200px, <code>normal</code> 340px, <code>medium</code> 400px,{" "}
                                    <code>large</code> 500px. The panel never runs over the viewport.
                                </p>
                            </div>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={withCloseButton}
                                            onChange={e => setWithCloseButton(e.target.checked)}
                                        />
                                        {" "}Close (×) button (<code>withCloseButton</code>)
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="is-flex is-align-items-center">
                                        <span className="mr-2">its label (<code>closeLabel</code>)</span>
                                        <input
                                            className="input is-small"
                                            style={{ width: "9rem" }}
                                            type="text"
                                            value={closeLabel}
                                            disabled={!withCloseButton}
                                            onChange={e => setCloseLabel(e.target.value)}
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="field">
                                <label className="is-flex is-align-items-center">
                                    <span className="mr-2">z-index (<code>zIndex</code>)</span>
                                    <input
                                        className="input is-small"
                                        style={{ width: "6rem" }}
                                        type="number"
                                        placeholder="auto"
                                        value={stackOrder ?? ""}
                                        onChange={e => setStackOrder(e.target.value === "" ? undefined : Number(e.target.value))}
                                    />
                                </label>

                                <p className="help">
                                    Empty — a step above the overlays opened before it. Every overlay of the
                                    library gets <code>1001</code> or higher, so a lower value puts the panel
                                    under them.
                                </p>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={tinted}
                                        onChange={e => setTinted(e.target.checked)}
                                    />
                                    {" "}Extra class (<code>className</code>): <code>has-background-info-light</code>
                                </label>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={tagged}
                                        onChange={e => setTagged(e.target.checked)}
                                    />
                                    {" "}Data attribute (<code>data</code>): <code>data-demo-panel="note"</code>
                                </label>
                            </div>

                            <p className="help">
                                Clicks on the button inside the panel: <strong>{clicks}</strong>.
                                {" "}<code>onClose</code> calls: <strong>{closes}</strong>
                            </p>
                        </div>
                    </div>
                </div>

                <FloatingPanel
                    opened={opened}
                    position={current.position}
                    size={size}
                    withCloseButton={withCloseButton}
                    closeLabel={closeLabel}
                    zIndex={stackOrder}
                    className={tinted ? "has-background-info-light" : undefined}
                    data={tagged ? { "data-demo-panel": "note" } : undefined}
                    onClose={() => { setCloses(count => count + 1); setOpened(false); }}
                >
                    <p>
                        A plain <code>card</code> with any content: a text, a form, buttons. Type into the
                        field and close the panel — the text is kept while it is hidden.
                    </p>

                    <div className="field">
                        <input className="input is-small" type="text" placeholder="Focusable input" />
                    </div>

                    <div className="buttons">
                        <button
                            type="button"
                            className="button is-small is-primary"
                            onClick={() => setClicks(count => count + 1)}
                        >
                            Click me
                        </button>
                    </div>
                </FloatingPanel>
            </div>
        </section>
    );
};

export default FloatingPanelExamples;
