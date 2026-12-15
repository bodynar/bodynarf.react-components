import { FC, useState } from "react";

import SemiCircleMeter, { SemiCircleMeterFillDirection, SemiCircleMeterOrientation } from "@bodynarf/react.components/components/semiCircleMeter";
import CircularMeter from "@bodynarf/react.components/components/circularMeter";
import { ElementColor, ElementSize } from "@bodynarf/react.components";


const SIZES: Array<{ label: string; value: ElementSize | undefined }> = [
    { label: "default", value: undefined },
    { label: "small", value: ElementSize.Small },
    { label: "medium", value: ElementSize.Medium },
    { label: "large", value: ElementSize.Large },
];

const ORIENTATIONS: Array<SemiCircleMeterOrientation> = ["up", "down"];

const FILL_DIRECTIONS: Array<SemiCircleMeterFillDirection> = ["left-to-right", "right-to-left"];

const COLORS: Array<{ label: string; value: ElementColor | undefined }> = [
    { label: "primary", value: undefined },
    { label: "link", value: ElementColor.Link },
    { label: "info", value: ElementColor.Info },
    { label: "success", value: ElementColor.Success },
    { label: "warning", value: ElementColor.Warning },
    { label: "danger", value: ElementColor.Danger },
    { label: "default", value: ElementColor.Default },
];

const RANGES: Array<{ label: string; min: number; max: number }> = [
    { label: "0 – 100", min: 0, max: 100 },
    { label: "50 – 100", min: 50, max: 100 },
    { label: "0 – 50", min: 0, max: 50 },
];

const STROKE_WIDTHS: Array<{ label: string; value: number | undefined }> = [
    { label: "4", value: 4 },
    { label: "8 (default)", value: undefined },
    { label: "10", value: 10 },
];

const STEPS: Array<{ label: string; value: number | undefined }> = [
    { label: "1 (default)", value: undefined },
    { label: "0.1", value: 0.1 },
    { label: "0.01", value: 0.01 },
];

const labels = (items: Array<{ label: string }>): Array<string> => items.map(item => item.label);

/** A row of toggle buttons: one setting of the meter */
const Choices: FC<{ items: Array<string>; active: number; disabled?: boolean; onSelect: (index: number) => void }> = ({ items, active, disabled, onSelect }) => (
    <div className="buttons">
        {items.map((item, index) => (
            <button
                key={item}
                type="button"
                disabled={disabled}
                className={`button is-small ${active === index ? "is-primary" : ""}`}
                onClick={() => onSelect(index)}
            >
                {item}
            </button>
        ))}
    </div>
);

const SemiCircleMeterExamples: FC = () => {
    const [value, setValue] = useState(60);
    const [rangeIndex, setRangeIndex] = useState(0);
    const [stepIndex, setStepIndex] = useState(0);
    const [orientationIndex, setOrientationIndex] = useState(0);
    const [fillDirectionIndex, setFillDirectionIndex] = useState(0);
    const [colorIndex, setColorIndex] = useState(0);
    const [sizeIndex, setSizeIndex] = useState(0);
    const [strokeWidthIndex, setStrokeWidthIndex] = useState(1);
    const [customTrack, setCustomTrack] = useState(false);
    const [label, setLabel] = useState("Storage used");
    const [valueTemplate, setValueTemplate] = useState("{value}%");
    const [title, setTitle] = useState("Used space");
    const [shifted, setShifted] = useState(false);
    const [tagged, setTagged] = useState(true);

    const { min, max } = RANGES[rangeIndex];
    const step = STEPS[stepIndex].value ?? 1;
    // An empty or a full arc looks the same from both ends
    const canTurn = value > min && value < max;

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Semi Circle Meter</h1>

                        <p className="block help">
                            A read-only half of the <code>CircularMeter</code> ring: the same sizes, colors,
                            track and transition, with the caption outside the SVG. The full ring that can be
                            dragged is <code>CircularMeter</code>. Everything on this page configures the
                            meter in the box below.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <div className="field">
                                <label className="label">Value (<code>value</code>)</label>
                                <div className="is-flex is-align-items-center">
                                    <input
                                        type="range"
                                        min={0}
                                        max={100}
                                        step={step}
                                        value={value}
                                        onChange={e => setValue(Number(e.target.value))}
                                        style={{ width: "16rem" }}
                                    />
                                    <button
                                        className="button is-small ml-3"
                                        type="button"
                                        onClick={() => setValue(Math.round(Math.random() * 100))}
                                    >
                                        Random
                                    </button>
                                </div>
                                <p className="help">
                                    The arc shows the share of the range that the value covers; how the number
                                    inside is displayed is set by <code>step</code>.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Range (<code>min</code> / <code>max</code>)</label>
                                <Choices
                                    items={labels(RANGES)}
                                    active={rangeIndex}
                                    onSelect={setRangeIndex}
                                />
                                <p className="help">
                                    With the range <code>50 – 100</code> the value <code>60</code> fills a
                                    fifth of the arc. With the maximum of <code>50</code> it is above the
                                    maximum and the arc is full; below the minimum it is empty. The number
                                    inside stays the value itself.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Step (<code>step</code>)</label>
                                <Choices
                                    items={labels(STEPS)}
                                    active={stepIndex}
                                    onSelect={setStepIndex}
                                />
                                <p className="help">
                                    The number inside has as many digits after the decimal point as the step
                                    has; with the default step of <code>1</code> it is rounded to an integer.
                                    The value slider moves by the same step.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Orientation (<code>orientation</code>)</label>
                                <Choices
                                    items={ORIENTATIONS}
                                    active={orientationIndex}
                                    onSelect={setOrientationIndex}
                                />
                                <p className="help">
                                    <code>down</code> turns the arch into a bowl and moves the caption over it.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Fill direction (<code>fillDirection</code>)</label>
                                <Choices
                                    items={FILL_DIRECTIONS}
                                    active={fillDirectionIndex}
                                    disabled={!canTurn}
                                    onSelect={setFillDirectionIndex}
                                />
                                <p className="help">
                                    The end of the arc the fill starts from. Works only while the value is
                                    inside the (<code>{min}</code>, <code>{max}</code>) range: an empty or a
                                    full arc looks the same from both ends
                                    {canTurn ? "." : ` — set a value between ${min} and ${max} to switch it.`}
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Color (<code>style</code>)</label>
                                <Choices
                                    items={labels(COLORS)}
                                    active={colorIndex}
                                    onSelect={setColorIndex}
                                />
                                <p className="help">
                                    The color of the arc — the colors of the ring of{" "}
                                    <code>CircularMeter</code>. The track keeps its own color.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Size (<code>size</code>)</label>
                                <Choices
                                    items={labels(SIZES)}
                                    active={sizeIndex}
                                    onSelect={setSizeIndex}
                                />
                                <p className="help">
                                    The width of the arc: 80 / 120 / 160 / 200 px. It is half as tall, the
                                    value inside scales along.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Stroke width (<code>strokeWidth</code>)</label>
                                <Choices
                                    items={labels(STROKE_WIDTHS)}
                                    active={strokeWidthIndex}
                                    onSelect={setStrokeWidthIndex}
                                />
                                <p className="help">
                                    The thickness of the arc and the track. <code>10</code> is the widest
                                    that keeps the arc inside the SVG.
                                </p>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={customTrack}
                                        onChange={e => setCustomTrack(e.target.checked)}
                                    />
                                    {" "}Track color (<code>trackColor</code>): <code>var(--bbr-grey)</code>
                                </label>
                            </div>
                            <p className="help">
                                Any CSS color of the track. Without it the track is <code>--bbr-grey-lighter</code>.
                            </p>

                            <div className="field">
                                <label className="label">Label (<code>label</code>)</label>
                                <div className="control" style={{ width: "16rem" }}>
                                    <input
                                        className="input is-small"
                                        type="text"
                                        value={label}
                                        onChange={e => setLabel(e.target.value)}
                                    />
                                </div>
                                <p className="help">
                                    The caption is HTML outside the SVG: under the arc, over it with{" "}
                                    <code>orientation=&quot;down&quot;</code>. An empty label draws no caption.
                                    It also names the meter for screen readers.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Value template (<code>valueTemplate</code>)</label>
                                <div className="control" style={{ width: "16rem" }}>
                                    <input
                                        className="input is-small"
                                        type="text"
                                        value={valueTemplate}
                                        onChange={e => setValueTemplate(e.target.value)}
                                    />
                                </div>
                                <p className="help">
                                    <code>&#123;value&#125;</code> is replaced with the current value. The
                                    default template is <code>&#123;value&#125;</code>. The text sits inside
                                    the arch: six or seven digits fit, a longer one runs into the arc — move
                                    the rest into <code>label</code>.
                                </p>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={shifted}
                                        onChange={e => setShifted(e.target.checked)}
                                    />
                                    {" "}Extra class (<code>className</code>): <code>ml-auto</code>
                                </label>
                            </div>
                            <p className="help">
                                Bulma helpers passed in <code>className</code> keep working:{" "}
                                <code>ml-auto</code> pushes the meter to the right edge of the row.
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
                                        checked={tagged}
                                        onChange={e => setTagged(e.target.checked)}
                                    />
                                    {" "}Data attribute (<code>data</code>): <code>data-demo="storage"</code>
                                </label>
                            </div>
                        </div>

                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <div className="is-flex is-align-items-center">
                                <span className="mr-3">Used: <code>{value}</code> of <code>{max}</code></span>

                                <SemiCircleMeter
                                    value={value}
                                    min={min}
                                    max={max}
                                    orientation={ORIENTATIONS[orientationIndex]}
                                    fillDirection={FILL_DIRECTIONS[fillDirectionIndex]}
                                    step={STEPS[stepIndex].value}
                                    size={SIZES[sizeIndex].value}
                                    style={COLORS[colorIndex].value}
                                    trackColor={customTrack ? "var(--bbr-grey)" : undefined}
                                    strokeWidth={STROKE_WIDTHS[strokeWidthIndex].value}
                                    label={label}
                                    valueTemplate={valueTemplate}
                                    title={title}
                                    className={shifted ? "ml-auto" : undefined}
                                    data={tagged ? { "data-demo": "storage" } : undefined}
                                />
                            </div>

                            <p className="help">
                                Hover the meter to see the <code>title</code>. The arc grows with the 0.4 s
                                transition of the ring. The root carries <code>role="progressbar"</code> with{" "}
                                <code>aria-valuenow</code>, <code>aria-valuemin</code> and{" "}
                                <code>aria-valuemax</code>.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">Sizes</p>
                            <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                                {SIZES.map((s, i) => (
                                    <SemiCircleMeter
                                        key={s.label}
                                        value={25 + i * 20}
                                        size={s.value}
                                        valueTemplate="{value}%"
                                        label={s.label}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="column">
                            <p className="help mb-1">Orientation and fill direction</p>
                            <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                                {ORIENTATIONS.map(o => FILL_DIRECTIONS.map(f => (
                                    <SemiCircleMeter
                                        key={`${o} ${f}`}
                                        value={60}
                                        orientation={o}
                                        fillDirection={f}
                                        label={`${o}, from the ${f === "left-to-right" ? "left" : "right"}`}
                                    />
                                )))}
                            </div>
                        </div>
                    </div>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">
                                Colors (<code>style</code>), a custom range, a custom track and stroke
                            </p>
                            <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                                {COLORS.map((c, index) => (
                                    <SemiCircleMeter
                                        key={c.label}
                                        value={40 + index * 8}
                                        style={c.value}
                                        label={c.label}
                                    />
                                ))}
                            </div>
                            <div className="is-flex is-flex-wrap-wrap is-align-items-center mt-4" style={{ gap: "1.5rem" }}>
                                <SemiCircleMeter
                                    value={175}
                                    min={0}
                                    max={250}
                                    label="of 250 points"
                                    size={ElementSize.Medium}
                                />
                                <SemiCircleMeter
                                    value={72}
                                    trackColor="var(--bbr-info-light)"
                                    strokeWidth={10}
                                    style={ElementColor.Info}
                                    valueTemplate="{value}%"
                                    label="strokeWidth 10, custom track"
                                    size={ElementSize.Medium}
                                />
                            </div>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                Next to the full ring: the same sizes and colors
                            </p>
                            <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                                <SemiCircleMeter
                                    value={62}
                                    valueTemplate="{value}%"
                                    label="half-ring"
                                    style={ElementColor.Success}
                                />
                                <CircularMeter
                                    value={62}
                                    valueTemplate="{value}%"
                                    label="ring"
                                    style={ElementColor.Success}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SemiCircleMeterExamples;
