import { FC, useState } from "react";

import Spinner from "@bodynarf/react.components/components/spinner";
import { ElementColor, ElementSize } from "@bodynarf/react.components";

const SpinnerExamples: FC = () => {
    const [showOverlay, setShowOverlay] = useState(false);
    const [zIndexVisible, setZIndexVisible] = useState(true);
    const [zIndex, setZIndex] = useState(10);
    const [showCustom, setShowCustom] = useState(true);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Spinner</h1>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="is-flex is-align-items-center" style={{ gap: "2rem", flexWrap: "wrap" }}>
                        {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map((s) => (
                            <div key={s} className="has-text-centered">
                                <Spinner size={s} />
                                <p className="help mt-2">{s}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Colors</p>
                    <div className="is-flex is-align-items-center" style={{ gap: "2rem", flexWrap: "wrap" }}>
                        {(
                            [
                                [ElementColor.Primary, "Primary"],
                                [ElementColor.Link, "Link"],
                                [ElementColor.Info, "Info"],
                                [ElementColor.Success, "Success"],
                                [ElementColor.Warning, "Warning"],
                                [ElementColor.Danger, "Danger"]
                            ] as const
                        ).map(([c, label]) => (
                            <div key={c} className="has-text-centered">
                                <Spinner style={c} />
                                <p className="help mt-2">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Overlay */}
                <div className="box">
                    <p className="subtitle is-5">Overlay spinner</p>
                    <p className="help mb-4">
                        <code>overlay</code> covers the nearest <code>position: relative</code> ancestor with a semi-transparent backdrop.{" "}
                        <code>visible</code> toggles the spinner without unmounting it.
                    </p>
                    <div style={{ position: "relative", minHeight: 120, padding: "1rem" }}>
                        <p>This is some content under the overlay.</p>
                        <p className="is-size-7 has-text-grey">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                        <Spinner overlay visible={showOverlay} />
                    </div>
                    <button
                        type="button"
                        className="button is-small is-light mt-3"
                        onClick={() => {
                            setShowOverlay(true);
                            setTimeout(() => setShowOverlay(false), 2500);
                        }}
                    >
                        Show overlay (2.5 s)
                    </button>
                </div>

                {/* zIndex */}
                <div className="box">
                    <p className="subtitle is-5">Overlay zIndex</p>
                    <p className="help mb-4">
                        <code>zIndex</code> is the stack order of the overlay. Works only with <code>overlay</code>. The tag inside has{" "}
                        <code>z-index: 20</code>: the default <code>10</code> leaves it above the backdrop.
                    </p>
                    <div style={{ position: "relative", minHeight: 120, padding: "1rem" }}>
                        <p>This is some content under the overlay.</p>
                        <p className="is-size-7 has-text-grey">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                        <span className="tag is-warning" style={{ position: "absolute", top: 8, right: 8, zIndex: 20 }}>
                            z-index: 20
                        </span>
                        <Spinner
                            overlay
                            visible={zIndexVisible}

                            zIndex={zIndex}
                        />
                    </div>
                    <div className="buttons mt-3">
                        <button
                            type="button"
                            className={`button is-small ${zIndexVisible ? "is-light" : "is-primary"}`}
                            onClick={() => setZIndexVisible((v) => !v)}
                        >
                            {zIndexVisible ? "Hide overlay" : "Show overlay"}
                        </button>
                        <button
                            type="button"
                            disabled={!zIndexVisible}
                            className={`button is-small ${zIndexVisible && zIndex === 10 ? "is-primary" : "is-light"}`}
                            onClick={() => {
                                setZIndexVisible(true);
                                setZIndex(10);
                            }}
                        >
                            zIndex: 10 (default)
                        </button>
                        <button
                            type="button"
                            disabled={!zIndexVisible}
                            className={`button is-small ${zIndexVisible && zIndex === 30 ? "is-primary" : "is-light"}`}
                            onClick={() => {
                                setZIndexVisible(true);
                                setZIndex(30);
                            }}
                        >
                            zIndex: 30
                        </button>
                    </div>
                    <p className="help">
                        {zIndexVisible
                            ? zIndex === 10
                                ? "The overlay is under the tag."
                                : "The overlay is over the tag."
                            : "The zIndex buttons are disabled while the overlay is hidden."}
                    </p>
                </div>

                {/* Custom children */}
                <div className="box">
                    <p className="subtitle is-5">Custom content (children)</p>
                    <p className="help mb-4">
                        <code>children</code> replaces the spinning circle. Works with and without <code>overlay</code>: <code>size</code>{" "}
                        sets the font size of the content, <code>style</code> — its text color.
                    </p>
                    <div className="is-flex is-align-items-flex-start" style={{ gap: "2rem", flexWrap: "wrap" }}>
                        <div style={{ flex: "1 1 16rem", minWidth: 0 }}>
                            <p className="help">
                                With <code>overlay</code>, <code>style: Info</code>
                            </p>
                            <div style={{ position: "relative", minHeight: 120, padding: "1rem" }}>
                                <p>This is some content under the overlay.</p>
                                <p className="is-size-7 has-text-grey">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                                <Spinner
                                    overlay
                                    visible={showCustom}

                                    style={ElementColor.Info}
                                >
                                    <>
                                        <Spinner size={ElementSize.Small} style={ElementColor.Info} />
                                        <span>Loading rows…</span>
                                    </>
                                </Spinner>
                            </div>
                            <button
                                type="button"
                                className={`button is-small mt-3 ${showCustom ? "is-light" : "is-primary"}`}
                                onClick={() => setShowCustom((v) => !v)}
                            >
                                {showCustom ? "Hide overlay" : "Show overlay"}
                            </button>
                        </div>
                        <div style={{ flex: "1 1 16rem", minWidth: 0 }}>
                            <p className="help">
                                Without <code>overlay</code>, <code>size: Large</code>, <code>style: Success</code>
                            </p>
                            <Spinner size={ElementSize.Large} style={ElementColor.Success}>
                                Loading…
                            </Spinner>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SpinnerExamples;
