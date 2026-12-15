import { CSSProperties, FC, useState } from "react";

import FloatingWindow from "@bodynarf/react.components/components/floatingWindow";
import { FloatingWindowAxis, FloatingWindowPosition } from "@bodynarf/react.components";


const AXES: Array<FloatingWindowAxis | undefined> = [undefined, "x", "y"];

/** The bottom-right corner is shared with the second window */
const CORNERS: Array<{ label: string; position: FloatingWindowPosition; code: string }> = [
    { label: "top-right", position: { top: 96, right: 32 }, code: "{ top: 96, right: 32 }" },
    { label: "top-left", position: { top: 96, left: 32 }, code: "{ top: 96, left: 32 }" },
    { label: "bottom-left", position: { bottom: 32, left: 32 }, code: "{ bottom: 32, left: 32 }" },
    { label: "bottom-right", position: { bottom: 32, right: 32 }, code: "{ bottom: 32, right: 32 }" },
];

// A custom drag handle is styled by the consumer
const HANDLE_STYLE: CSSProperties = { cursor: "grab", touchAction: "none", userSelect: "none" };

const FloatingWindowExamples: FC = () => {
    const [title, setTitle] = useState("Tasks");
    const [axis, setAxis] = useState<FloatingWindowAxis | undefined>(undefined);
    const [cornerIndex, setCornerIndex] = useState(0);
    const [enabled, setEnabled] = useState(true);
    const [stackOrder, setStackOrder] = useState(111);
    const [constrain, setConstrain] = useState(true);
    const [offset, setOffset] = useState(0);
    const [closable, setClosable] = useState(true);
    const [custom, setCustom] = useState(false);
    const [closeLabel, setCloseLabel] = useState("Close");
    const [width, setWidth] = useState<number | undefined>(undefined);
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);
    const [closed, setClosed] = useState(false);
    const [resetKey, setResetKey] = useState(0);
    const [clicks, setClicks] = useState(0);
    const [closes, setCloses] = useState(0);

    const corner = CORNERS[cornerIndex];

    /** `initialPosition` is applied on mount only, so another corner remounts the window */
    const mountAt = (index: number): void => {
        setCornerIndex(index);
        setResetKey(key => key + 1);
        setClosed(false);
    };

    const reset = (): void => {
        setResetKey(key => key + 1);
        setClosed(false);
    };

    const close = (): void => {
        setCloses(count => count + 1);
        setClosed(true);
    };

    const content = (
        <>
            <p>
                The window is a plain <code>Card</code>. Only its header is the drag handle.
            </p>

            <div className="field">
                <input className="input is-small" type="text" placeholder="Focusable input" />
            </div>

            <div className="buttons">
                <button
                    type="button"
                    className="button is-small is-primary"
                    onClick={() => setClicks(c => c + 1)}
                >
                    Click me
                </button>
            </div>
        </>
    );

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Floating Window</h1>

                        <p className="block help">
                            A draggable card pinned to the viewport. Drag the first window by its header — the controls
                            inside it stay clickable and never start a drag. Everything on this page configures it.
                            The second window has a custom drag handle with an area that does not drag.
                        </p>

                        <p className="block help">
                            For screen readers the window is a <code>dialog</code> named by the{" "}
                            <code>title</code> — with a custom header too, where the title is not shown.
                        </p>

                        <p className="block help">
                            The window is rendered at the end of <code>body</code>, like every overlay of the
                            library. <kbd>Escape</kbd> calls <code>onClose</code> while the window is the top
                            overlay. When the window unmounts with the focus inside it, the focus returns to the
                            element that had it before the window appeared.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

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
                                <label className="label">Axis (<code>axis</code>)</label>
                                <div className="buttons">
                                    {AXES.map(a => (
                                        <button
                                            key={a ?? "both"}
                                            type="button"
                                            className={`button is-small ${axis === a ? "is-primary" : ""}`}
                                            onClick={() => setAxis(a)}
                                        >
                                            {a ? `${a} only` : "both"}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="field">
                                <label className="label">Initial position (<code>initialPosition</code>)</label>
                                <div className="buttons">
                                    {CORNERS.map((c, index) => (
                                        <button
                                            key={c.label}
                                            type="button"
                                            className={`button is-small ${cornerIndex === index ? "is-primary" : ""}`}
                                            onClick={() => mountAt(index)}
                                        >
                                            {c.label}
                                        </button>
                                    ))}

                                    <button
                                        type="button"
                                        className="button is-small"
                                        onClick={reset}
                                    >
                                        Reset position
                                    </button>
                                </div>
                                <p className="help">
                                    <code>{corner.code}</code> — applied once, on mount. A left corner puts the
                                    window over the sidebar: drag it away or pick another corner.
                                </p>
                            </div>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={enabled}
                                            onChange={e => setEnabled(e.target.checked)}
                                        />
                                        {" "}Draggable (<code>enabled</code>)
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="is-flex is-align-items-center">
                                        <span className="mr-2">z-index (<code>index</code>)</span>
                                        <input
                                            className="input is-small"
                                            style={{ width: "4rem" }}
                                            type="number"
                                            value={stackOrder}
                                            onChange={e => setStackOrder(Number(e.target.value))}
                                        />
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="is-flex is-align-items-center">
                                        <span className="mr-2">width (<code>width</code>), px</span>
                                        <input
                                            className="input is-small"
                                            style={{ width: "5rem" }}
                                            type="number"
                                            min={0}
                                            placeholder="20rem"
                                            value={width ?? ""}
                                            onChange={e => setWidth(e.target.value === "" ? undefined : Number(e.target.value))}
                                        />
                                    </label>
                                </div>
                            </div>

                            <p className="help">
                                The second window has <code>{"index={112}"}</code>, one above the default: it is drawn over the first
                                one where they overlap. Drag the first window onto it or pick <code>bottom-right</code>,
                                then type a greater value to raise the first window.
                            </p>

                            <p className="help">
                                Empty width — <code>20rem</code>. A number is taken in px, a string is any CSS value.
                                The overlays of the library get <code>1001</code> and higher, so a window stays under
                                them until its <code>index</code> is greater.
                            </p>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={constrain}
                                            onChange={e => setConstrain(e.target.checked)}
                                        />
                                        {" "}Keep inside the viewport (<code>constrainToViewport</code>)
                                    </label>
                                </div>

                                <div className="control">
                                    <label className="is-flex is-align-items-center">
                                        <span className="mr-2">gap (<code>constrainOffset</code>), px</span>
                                        <input
                                            className="input is-small"
                                            style={{ width: "4rem" }}
                                            type="number"
                                            min={0}
                                            value={offset}
                                            onChange={e => setOffset(Number(e.target.value))}
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="field is-grouped is-grouped-multiline">
                                <div className="control">
                                    <label className="checkbox">
                                        <input
                                            type="checkbox"
                                            checked={closable}
                                            onChange={e => setClosable(e.target.checked)}
                                        />
                                        {" "}Close (×) button (<code>onClose</code>)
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
                                            disabled={!closable}
                                            onChange={e => setCloseLabel(e.target.value)}
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={custom}
                                        onChange={e => setCustom(e.target.checked)}
                                    />
                                    {" "}Custom header and body (<code>FloatingWindow.Header</code> / <code>FloatingWindow.Body</code>)
                                </label>
                            </div>

                            <p className="help">
                                Off — the default look: the window renders a <code>Card</code> header with the{" "}
                                <code>title</code> and the <code>delete</code> button and wraps the content into the body.
                                On — the header and the body are yours: <code>FloatingWindow.Header</code> is a plain{" "}
                                <code>{"<header>"}</code>, the window adds no markup and no styles to it (the Bulma{" "}
                                <code>card-header</code> class gives it the default look). <code>FloatingWindow.Close</code>{" "}
                                renders the close button from <code>onClose</code> and <code>closeLabel</code>. The header
                                stays the drag handle.
                            </p>

                            <p className="help">
                                Both slots are also found when they are nested into other elements. With{" "}
                                <code>FloatingWindow.Body</code> present the rest of the content is rendered as
                                is: nothing is wrapped into a body.
                            </p>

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
                                    {" "}Data attribute (<code>data</code>): <code>data-demo-window="tasks"</code>
                                </label>
                            </div>

                            <p className="help">
                                Clicks on the button inside the window: <strong>{clicks}</strong>.
                                {" "}<code>onClose</code> calls: <strong>{closes}</strong>
                            </p>
                        </div>

                        {closed
                            ? (
                                <button
                                    type="button"
                                    className="button is-small is-primary"
                                    onClick={() => setClosed(false)}
                                >
                                    Show the closed window
                                </button>
                            )
                            : (
                                <FloatingWindow
                                    key={resetKey}
                                    title={title}
                                    className={tinted ? "has-background-info-light" : undefined}
                                    data={tagged ? { "data-demo-window": "tasks" } : undefined}
                                    enabled={enabled}
                                    index={stackOrder}
                                    width={width}
                                    axis={axis}
                                    constrainToViewport={constrain}
                                    constrainOffset={offset}
                                    initialPosition={corner.position}
                                    closeLabel={closeLabel}
                                    onClose={closable ? close : undefined}
                                >
                                    {custom
                                        ? (
                                            <FloatingWindow.Header className="is-flex is-align-items-center px-3 py-2 has-background-info-light is-unselectable">
                                                <i className="bi bi-list-task mr-2" />

                                                <strong className="mr-auto">{title}</strong>

                                                <FloatingWindow.Close />
                                            </FloatingWindow.Header>
                                        )
                                        : null}

                                    {custom
                                        ? <FloatingWindow.Body>{content}</FloatingWindow.Body>
                                        : content}
                                </FloatingWindow>
                            )}
                    </div>
                </div>

                <FloatingWindow
                    title="Custom handle"
                    initialPosition={{ bottom: 32, right: 32 }}
                    index={112}
                    constrainOffset={16}
                    dragHandleSelector=".demo-floating-window__handle"
                    excludeDragHandleSelector=".demo-floating-window__no-drag"
                >
                    <div
                        className="demo-floating-window__handle is-flex is-align-items-center"
                        style={HANDLE_STYLE}
                    >
                        <i className="bi bi-grip-horizontal mr-2" />
                        <span className="has-text-grey">Drag from this strip</span>
                        <span className="tag is-light ml-auto demo-floating-window__no-drag">no drag</span>
                    </div>

                    <p className="mt-4">
                        The window follows only the strip above — its header is a plain caption here. The tag inside
                        the strip is excluded with <code>excludeDragHandleSelector</code>, and the window keeps a 16px
                        gap from the viewport edges.
                    </p>
                </FloatingWindow>
            </div>
        </section>
    );
};

export default FloatingWindowExamples;
