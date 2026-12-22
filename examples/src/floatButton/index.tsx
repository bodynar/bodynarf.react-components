import { FC, useState } from "react";

import FloatButton from "@bodynarf/react.components/components/floatButton";
import { ButtonStyle, ElementSize, FloatButtonShape, FloatPosition } from "@bodynarf/react.components";

const POSITIONS: FloatPosition[] = ["bottom-right", "bottom-left", "top-right", "top-left"];
const STYLES: ButtonStyle[] = [ButtonStyle.Primary, ButtonStyle.Info, ButtonStyle.Success, ButtonStyle.Warning, ButtonStyle.Danger];
const SIZES: ElementSize[] = [ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large];
const SHAPES: FloatButtonShape[] = [FloatButtonShape.Circle, FloatButtonShape.Rounded, FloatButtonShape.Square];

const FloatButtonExamples: FC = () => {
    const [position, setPosition] = useState<FloatPosition>("bottom-right");
    const [style, setStyle] = useState<ButtonStyle>(ButtonStyle.Primary);
    const [size, setSize] = useState<ElementSize>(ElementSize.Normal);
    const [shape, setShape] = useState<FloatButtonShape>(FloatButtonShape.Circle);
    const [withIcon, setWithIcon] = useState(true);
    const [withCaption, setWithCaption] = useState(false);
    const [ariaLabel, setAriaLabel] = useState("");
    const [clicks, setClicks] = useState(0);

    // The button always shows something: without the caption the icon stays
    const hasIcon = withIcon || !withCaption;

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Float Button</h1>

                <p className="block help">
                    A fixed-position floating action button pinned to a viewport corner. Configure it below — the live button updates
                    instantly. Since v1.16.2 the package outranks Bulma&apos;s <code>.button {"{ position: relative }"}</code> control rule
                    with a compound selector — the button stays fixed regardless of the consumer&apos;s CSS bundle order.
                </p>

                <div className="box">
                    <p className="subtitle is-5">Configuration</p>

                    <div className="field">
                        <label className="label">Position</label>
                        <div className="buttons">
                            {POSITIONS.map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    className={`button is-small ${position === p ? "is-primary" : ""}`}
                                    onClick={() => setPosition(p)}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="field">
                        <label className="label">Style</label>
                        <div className="buttons">
                            {STYLES.map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    className={`button is-small is-${s} ${style === s ? "is-outlined" : ""}`}
                                    onClick={() => setStyle(s)}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="field">
                        <label className="label">Size</label>
                        <div className="buttons">
                            {SIZES.map((sz) => (
                                <button
                                    key={sz}
                                    type="button"
                                    className={`button is-small ${size === sz ? "is-primary" : ""}`}
                                    onClick={() => setSize(sz)}
                                >
                                    {sz}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="field">
                        <label className="label">Shape</label>
                        <div className="buttons">
                            {SHAPES.map((sh) => (
                                <button
                                    key={sh}
                                    type="button"
                                    className={`button is-small ${shape === sh ? "is-primary" : ""}`}
                                    onClick={() => setShape(sh)}
                                >
                                    {sh}
                                </button>
                            ))}
                        </div>
                        <p className="help">
                            <code>shape</code> sets the corners. <code>circle</code> is a circle for a button with an icon only and a pill
                            for a button with a caption; <code>rounded</code> takes the radius of the controls, <code>square</code> has
                            none.
                        </p>
                    </div>

                    <div className="field">
                        <div className="control">
                            <label className="checkbox">
                                <input type="checkbox" checked={withIcon} onChange={(e) => setWithIcon(e.target.checked)} /> With icon
                            </label>{" "}
                            <label className="checkbox">
                                <input type="checkbox" checked={withCaption} onChange={(e) => setWithCaption(e.target.checked)} /> With
                                caption
                            </label>
                        </div>
                        <p className="help">
                            A button has an icon, a caption, or both: the caption goes after the icon. The text of the caption grows with
                            the size of the button.
                        </p>
                    </div>

                    <div className="field">
                        <label className="label">
                            Accessible name (<code>ariaLabel</code>)
                        </label>
                        <div className="control" style={{ width: "16rem" }}>
                            <input
                                className="input is-small"
                                type="text"
                                placeholder="Add new item"
                                value={ariaLabel}
                                onChange={(e) => setAriaLabel(e.target.value)}
                            />
                        </div>
                        <p className="help">
                            Without it the name is the caption, or the <code>title</code> for a button without a caption.
                        </p>
                    </div>

                    <p className="help">
                        Clicks on the float button: <strong>{clicks}</strong>
                    </p>
                </div>

                {/* The floating button itself — pinned to the viewport */}
                <FloatButton
                    icon={hasIcon ? "plus-lg" : undefined}
                    caption={withCaption ? "Add" : undefined}
                    position={position}
                    style={style}
                    size={size}
                    shape={shape}
                    title="Add new item"
                    ariaLabel={ariaLabel || undefined}
                    onClick={() => setClicks((c) => c + 1)}
                />
            </div>
        </section>
    );
};

export default FloatButtonExamples;
