import { FC, useState } from "react";

import CircularMeter, { CircularMeterSection } from "@bodynarf/react.components/components/circularMeter";
import { ElementColor, ElementSize } from "@bodynarf/react.components";

const STORAGE_SECTIONS: CircularMeterSection[] = [
    { value: 40, color: ElementColor.Info },
    { value: 25, color: ElementColor.Warning },
    { value: 15, color: ElementColor.Link }
];

const TITLED_SECTIONS: CircularMeterSection[] = [
    { value: 40, color: ElementColor.Info, title: "Documents — 40 Gb" },
    { value: 25, color: ElementColor.Warning, title: "Apps — 25 Gb" },
    { value: 15, color: ElementColor.Link, title: "Other — 15 Gb" }
];

const SECTION_GAPS = [0, 5, 10];

const START_ANGLES = [0, 90, 180, 270];

const TRANSITION_DURATIONS = [0, 250, 1000];

const CircularMeterExamples: FC = () => {
    const [battery, setBattery] = useState(65);
    const [volume, setVolume] = useState(40);
    const [transitionValue, setTransitionValue] = useState(40);
    const [usage, setUsage] = useState<number[]>([40, 25, 15]);
    const [rating, setRating] = useState(3.5);

    const shuffleUsage = () => {
        const first = Math.round(Math.random() * 60);
        const second = Math.round(Math.random() * (80 - first));

        setUsage([first, second, Math.round(Math.random() * (95 - first - second))]);
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Circular Meter</h1>

                <p className="block help">
                    SVG progress ring. Pass <code>readonly=&#123;false&#125;</code> + <code>onChange</code> to make it draggable /
                    keyboard-driven. A read-only meter has <code>role=&quot;progressbar&quot;</code>; an interactive one is a{" "}
                    <code>role=&quot;slider&quot;</code> in the Tab order.
                </p>

                {/* Values & colors */}
                <div className="box">
                    <p className="subtitle is-5">Values &amp; colors</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                        <div className="has-text-centered">
                            <CircularMeter value={25} color={ElementColor.Primary} valueTemplate="{value}%" label="primary" />
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter value={60} color={ElementColor.Info} valueTemplate="{value}%" label="info" />
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter value={85} color={ElementColor.Success} valueTemplate="{value}%" label="success" />
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter value={42} color={ElementColor.Warning} valueTemplate="{value}%" label="warning" />
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter value={12} color={ElementColor.Danger} valueTemplate="{value}%" label="danger" />
                        </div>
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                        {([ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large] as ElementSize[]).map((sz, i) => (
                            <div key={sz} className="has-text-centered">
                                <CircularMeter
                                    value={20 + i * 20}
                                    size={sz}
                                    color={ElementColor.Link}
                                    valueTemplate="{value}%"
                                    label={sz}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Custom range & template */}
                <div className="box">
                    <p className="subtitle is-5">Custom range &amp; track color</p>
                    <p className="help mb-3">min=0, max=250, value=175, custom track color</p>
                    <CircularMeter
                        value={175}
                        min={0}
                        max={250}
                        step={5}
                        color={ElementColor.Primary}
                        trackColor="#e8e8e8"
                        valueTemplate="{value} / 250"
                        label="points"
                        size={ElementSize.Medium}
                    />
                </div>

                {/* Fractional step */}
                <div className="box">
                    <p className="subtitle is-5">Fractional step</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "2.5rem" }}>
                        <div className="has-text-centered">
                            <CircularMeter value={4.3} min={0} max={5} step={0.1} valueTemplate="{value} / 5" label="step 0.1" />
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter value={72.5} step={0.1} valueTemplate="{value}%" label="step 0.1" />
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter value={72.5} valueTemplate="{value}%" label="step 1 (default)" />
                        </div>
                        <div className="has-text-centered">
                            <p className="help mb-2">Rating (step 0.5)</p>
                            <CircularMeter
                                value={rating}
                                min={0}
                                max={5}
                                readonly={false}
                                step={0.5}
                                style={ElementColor.Warning}
                                valueTemplate="{value} / 5"
                                onChange={setRating}
                                size={ElementSize.Medium}
                            />
                        </div>
                    </div>
                    <p className="help mt-3">
                        The number in the center has as many digits after the decimal point as <code>step</code> has. With the default step
                        of <code>1</code> the value is rounded to an integer.
                    </p>
                </div>

                {/* Interactive */}
                <div className="box">
                    <p className="subtitle is-5">Interactive (drag / arrow keys)</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "2.5rem" }}>
                        <div className="has-text-centered">
                            <p className="help mb-2">Battery</p>
                            <CircularMeter
                                value={battery}
                                readonly={false}
                                step={1}
                                color={ElementColor.Success}
                                valueTemplate="{value}%"
                                onChange={setBattery}
                                size={ElementSize.Medium}
                            />
                        </div>
                        <div className="has-text-centered">
                            <p className="help mb-2">Volume (step 5)</p>
                            <CircularMeter
                                value={volume}
                                readonly={false}
                                step={5}
                                color={ElementColor.Info}
                                valueTemplate="{value}"
                                label="vol"
                                onChange={setVolume}
                                size={ElementSize.Medium}
                            />
                        </div>
                    </div>
                    <p className="help mt-3">
                        Click + drag on a meter, or focus it (Tab) and use ↑ / ↓ (also → / ←) arrows. <kbd>Home</kbd> and <kbd>End</kbd>{" "}
                        jump to the ends of the range. Every change lands on the grid of <code>step</code> counted from <code>min</code>.
                        <code>label</code> names the meter for screen readers. A focused meter gets no outline.
                    </p>
                </div>

                {/* Sections */}
                <div className="box">
                    <p className="subtitle is-5">Sections</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "2.5rem" }}>
                        <div className="has-text-centered">
                            <CircularMeter value={80} sections={STORAGE_SECTIONS} valueTemplate="{value}%" label="used" />
                            <p className="help">
                                40 / 25 / 15, <code>color</code>
                            </p>
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter value={80} sections={TITLED_SECTIONS} valueTemplate="{value}%" label="used" />
                            <p className="help">
                                hover the sections: <code>title</code>
                            </p>
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter
                                value={65}
                                sections={[{ value: 40 }, { value: 25, color: ElementColor.Danger }]}
                                valueTemplate="{value}%"
                                label="used"
                            />
                            <p className="help">
                                without <code>color</code>: the color of the meter
                            </p>
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter
                                value={175}
                                min={0}
                                max={250}
                                sections={[
                                    { value: 100, color: ElementColor.Info },
                                    { value: 50, color: ElementColor.Warning },
                                    { value: 25 }
                                ]}
                                valueTemplate="{value} / 250"
                                label="points"
                            />
                            <p className="help">
                                <code>max=&#123;250&#125;</code>: 100 / 50 / 25
                            </p>
                        </div>
                        <div className="has-text-centered">
                            <CircularMeter
                                value={65}
                                style={ElementColor.Danger}
                                sections={[
                                    { value: 40, color: ElementColor.Primary },
                                    { value: 25, color: ElementColor.Info }
                                ]}
                                valueTemplate="{value}%"
                                label="used"
                            />
                            <p className="help">
                                a <code>Primary</code> section on a <code>danger</code> meter
                            </p>
                        </div>
                    </div>
                    <p className="help mt-3">
                        A section takes a share of the <code>min</code> – <code>max</code> range and follows the previous one; the ones that
                        do not fit are cut. <code>sections</code> works in the read-only mode only.
                    </p>
                </div>

                {/* Section gap */}
                <div className="box">
                    <p className="subtitle is-5">Section gap</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                        {SECTION_GAPS.map((gap) => (
                            <div key={gap} className="has-text-centered">
                                <CircularMeter
                                    value={80}
                                    sections={STORAGE_SECTIONS}
                                    sectionGap={gap}
                                    valueTemplate="{value}%"
                                    label={`${gap}° gap`}
                                />
                            </div>
                        ))}
                    </div>
                    <p className="help mt-3">
                        <code>sectionGap</code> is counted in degrees: every section gets half of it on each side.
                    </p>
                </div>

                {/* Start angle */}
                <div className="box">
                    <p className="subtitle is-5">Start angle</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                        {START_ANGLES.map((angle) => (
                            <div key={angle} className="has-text-centered">
                                <CircularMeter
                                    value={40}
                                    startAngle={angle}
                                    color={ElementColor.Link}
                                    valueTemplate="{value}%"
                                    label={`${angle}°`}
                                />
                            </div>
                        ))}
                    </div>
                    <p className="help mt-3">
                        <code>startAngle</code> is counted clockwise from 12 o&apos;clock: <code>0</code> is right, <code>90</code> is
                        bottom, <code>180</code> is left, <code>270</code> is top (the default). Works in the read-only mode only.
                    </p>
                </div>

                {/* Transition */}
                <div className="box">
                    <p className="subtitle is-5">Transition</p>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center" style={{ gap: "1.5rem" }}>
                        {TRANSITION_DURATIONS.map((duration) => (
                            <div key={duration} className="has-text-centered">
                                <CircularMeter
                                    value={transitionValue}
                                    transitionDuration={duration}
                                    color={ElementColor.Primary}
                                    valueTemplate="{value}%"
                                />
                                <p className="help">
                                    <code>transitionDuration=&#123;{duration}&#125;</code>
                                </p>
                            </div>
                        ))}
                        <div>
                            <button
                                className="button is-small is-primary"
                                type="button"
                                onClick={() => setTransitionValue(Math.round(Math.random() * 100))}
                            >
                                Random value
                            </button>
                            <p className="help">
                                The arc takes <code>transitionDuration</code> milliseconds to reach a new value; <code>0</code> changes it
                                at once. The default is <code>400</code>.
                            </p>
                        </div>
                    </div>
                    <div className="is-flex is-flex-wrap-wrap is-align-items-center mt-4" style={{ gap: "1.5rem" }}>
                        {TRANSITION_DURATIONS.map((duration) => (
                            <div key={duration} className="has-text-centered">
                                <CircularMeter
                                    value={usage[0] + usage[1] + usage[2]}
                                    sections={usage.map((sectionValue, index) => ({
                                        value: sectionValue,
                                        color: STORAGE_SECTIONS[index].color
                                    }))}
                                    transitionDuration={duration}
                                    valueTemplate="{value}%"
                                />
                                <p className="help">
                                    <code>transitionDuration=&#123;{duration}&#125;</code>
                                </p>
                            </div>
                        ))}
                        <div>
                            <button className="button is-small is-primary" type="button" onClick={shuffleUsage}>
                                Shuffle sections
                            </button>
                            <p className="help">A section that grows pushes the next ones along the ring.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CircularMeterExamples;
