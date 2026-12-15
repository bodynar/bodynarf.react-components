import { FC, useState } from "react";

import Burger, { BurgerProps } from "@bodynarf/react.components/components/burger";
import Button from "@bodynarf/react.components/components/button";
import Toolbar from "@bodynarf/react.components/components/toolbar";
import { ButtonStyle, ElementSize } from "@bodynarf/react.components";


const SIZES: Array<{ label: string; value: ElementSize | undefined }> = [
    { label: "default", value: undefined },
    { label: "small", value: ElementSize.Small },
    { label: "medium", value: ElementSize.Medium },
    { label: "large", value: ElementSize.Large },
];

const STATES: Array<{ label: string; value: boolean }> = [
    { label: "closed", value: false },
    { label: "opened", value: true },
];

/** A burger with the state kept by its parent — the usual usage */
const MenuToggle: FC<Pick<BurgerProps, "size" | "className">> = ({ size, className }) => {
    const [opened, setOpened] = useState(false);

    return (
        <Burger
            opened={opened}
            size={size}
            title="Toggle navigation"
            className={className}
            onClick={() => setOpened(!opened)}
        />
    );
};

const BurgerExamples: FC = () => {
    const [stateIndex, setStateIndex] = useState(0);
    const [sizeIndex, setSizeIndex] = useState(0);
    const [withOnClick, setWithOnClick] = useState(true);
    const [clicks, setClicks] = useState(0);
    const [title, setTitle] = useState("Toggle navigation");
    const [tinted, setTinted] = useState(false);
    const [tagged, setTagged] = useState(true);

    const opened = STATES[stateIndex].value;

    const onBurgerClick = () => {
        setStateIndex(opened ? 0 : 1);
        setClicks(clicks + 1);
    };

    return (
        <section className="section">
            <div className="container">
                <div className="columns">
                    <div className="column is-6-desktop">
                        <h1 className="title is-3">Burger</h1>

                        <p className="block help">
                            A «burger ↔ cross» toggle button: the Bulma <code>navbar-burger</code> that
                            gets its <code>is-active</code> class when <code>opened</code> is set. The
                            state belongs to the parent, the burger only shows it. Unlike the burger of
                            the Bulma navbar it is shown at any viewport width. Everything on this page
                            configures the burger in the box below.
                        </p>

                        <div className="box">
                            <p className="subtitle is-5">Configuration</p>

                            <div className="field">
                                <label className="label">Opened (<code>opened</code>)</label>
                                <div className="buttons">
                                    {STATES.map((s, index) => (
                                        <button
                                            key={s.label}
                                            type="button"
                                            className={`button is-small ${stateIndex === index ? "is-primary" : ""}`}
                                            onClick={() => setStateIndex(index)}
                                        >
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                                <p className="help">
                                    The lines fold into a cross when the burger is opened. A click on the
                                    burger itself switches the state too — through <code>onClick</code>.
                                </p>
                            </div>

                            <div className="field">
                                <label className="label">Size (<code>size</code>)</label>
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
                                    Scales the button and its lines. The default is the size of the Bulma
                                    navbar burger.
                                </p>
                            </div>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={withOnClick}
                                        onChange={e => setWithOnClick(e.target.checked)}
                                    />
                                    {" "}Click handler (<code>onClick</code>): switches <code>opened</code>
                                </label>
                            </div>
                            <p className="help">
                                The burger has no state of its own — the handler is where the parent
                                changes it. Without the handler a click on the burger changes nothing.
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
                                        checked={tinted}
                                        onChange={e => setTinted(e.target.checked)}
                                    />
                                    {" "}Extra class (<code>className</code>): <code>has-text-primary</code>
                                </label>
                            </div>
                            <p className="help">
                                The lines take the text color, so the Bulma color helpers recolor them.
                            </p>

                            <div className="field">
                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        checked={tagged}
                                        onChange={e => setTagged(e.target.checked)}
                                    />
                                    {" "}Data attribute (<code>data</code>): <code>data-demo="navigation"</code>
                                </label>
                            </div>
                        </div>

                        <div className="box">
                            <p className="subtitle is-5">Result</p>

                            <div className="is-flex is-align-items-center">
                                <Burger
                                    opened={opened}
                                    size={SIZES[sizeIndex].value}
                                    onClick={withOnClick ? onBurgerClick : undefined}
                                    title={title}
                                    className={tinted ? "has-text-primary" : undefined}
                                    data={tagged ? { "data-demo": "navigation" } : undefined}
                                />

                                <span className="ml-3">
                                    The menu is {opened ? "opened" : "closed"}, <code>onClick</code> was
                                    called {clicks} {clicks === 1 ? "time" : "times"}
                                </span>
                            </div>

                            <p className="help">
                                Hover the burger to see the <code>title</code> — it also names the button
                                for screen readers. The root carries <code>aria-expanded</code> with the
                                value of <code>opened</code>. Without a <code>title</code> the button is
                                named <code>Menu</code>; <code>ariaLabel</code> sets its own name.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">Variants</p>

                    <div className="columns">
                        <div className="column">
                            <p className="help mb-1">Sizes, closed and opened</p>
                            {SIZES.map(s => (
                                <div key={s.label} className="is-flex is-align-items-center">
                                    <span className="is-flex-grow-1">{s.label}</span>

                                    <Burger size={s.value} title={`${s.label}, closed`} />
                                    <Burger size={s.value} opened title={`${s.label}, opened`} />
                                </div>
                            ))}
                        </div>

                        <div className="column">
                            <p className="help mb-1">In a toolbar: the burger stays where it is placed</p>
                            <Toolbar withBorder>
                                <MenuToggle />

                                <span>Application title</span>

                                <Button
                                    className="ml-auto"
                                    caption="Sign in"
                                    style={ButtonStyle.Primary}
                                    onClick={() => {}}
                                />
                            </Toolbar>

                            <p className="help mb-1 mt-4">
                                Pushed to the right edge: <code>ml-auto</code> in <code>className</code>
                            </p>
                            <Toolbar withBorder>
                                <span>Application title</span>

                                <MenuToggle className="ml-auto" />
                            </Toolbar>
                        </div>

                        <div className="column">
                            <p className="help mb-1">
                                On a dark surface: <code>className</code> with <code>has-text-white</code>
                            </p>
                            <div className="is-flex is-align-items-center has-background-grey-dark p-2">
                                <MenuToggle className="has-text-white" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BurgerExamples;
