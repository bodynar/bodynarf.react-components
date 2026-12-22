import { FC, useState } from "react";

import Popover from "@bodynarf/react.components/components/popover";
import { PopoverPosition, PopoverTriggerType } from "@bodynarf/react.components";

const PopoverExamples: FC = () => {
    const [controlled, setControlled] = useState(false);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Popover</h1>

                {/* Positions */}
                <div className="box">
                    <p className="subtitle is-5">Positions</p>
                    <p className="help mb-4">
                        <code>position</code>: Top, Bottom (default), Left, Right.
                    </p>
                    <div className="is-flex" style={{ gap: "1.5rem", flexWrap: "wrap" }}>
                        {(["bottom", "top", "left", "right"] as const).map((pos) => (
                            <Popover key={pos} position={pos as PopoverPosition}>
                                <Popover.Trigger>
                                    <button type="button" className="button is-light is-small">
                                        {pos}
                                    </button>
                                </Popover.Trigger>
                                <Popover.Content>
                                    <div className="p-3" style={{ minWidth: 140 }}>
                                        Popover on <strong>{pos}</strong>
                                    </div>
                                </Popover.Content>
                            </Popover>
                        ))}
                    </div>
                </div>

                {/* Controlled */}
                <div className="box">
                    <p className="subtitle is-5">Controlled mode</p>
                    <p className="help mb-4">
                        Parent owns <code>visible</code> + <code>onToggle</code>.
                    </p>
                    <div className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                        <Popover visible={controlled} onToggle={setControlled}>
                            <Popover.Trigger>
                                <button type="button" className="button is-primary is-light">
                                    Trigger
                                </button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <div className="p-3">
                                    <p className="mb-2">Controlled popover</p>
                                    <button
                                        type="button"
                                        className="button is-small is-danger is-light"
                                        onClick={() => setControlled(false)}
                                    >
                                        Close
                                    </button>
                                </div>
                            </Popover.Content>
                        </Popover>
                        <span className={`tag ${controlled ? "is-primary" : "is-light"}`}>{controlled ? "open" : "closed"}</span>
                    </div>
                </div>

                {/* Rich content */}
                <div className="box">
                    <p className="subtitle is-5">Rich content</p>
                    <Popover>
                        <Popover.Trigger>
                            <button type="button" className="button is-info is-light">
                                <span className="icon">
                                    <i className="bi bi-info-circle" />
                                </span>
                                <span>User info</span>
                            </button>
                        </Popover.Trigger>
                        <Popover.Content>
                            <div className="p-4" style={{ minWidth: 200 }}>
                                <div className="is-flex is-align-items-center mb-2" style={{ gap: "0.75rem" }}>
                                    <span className="icon is-large" style={{ fontSize: "2rem" }}>
                                        👤
                                    </span>
                                    <div>
                                        <p className="is-size-6 has-text-weight-bold">Alice Johnson</p>
                                        <p className="is-size-7 has-text-grey">alice@example.com</p>
                                    </div>
                                </div>
                                <hr className="my-2" />
                                <p className="is-size-7">
                                    Role: <strong>Administrator</strong>
                                </p>
                                <p className="is-size-7">
                                    Last login: <strong>today</strong>
                                </p>
                            </div>
                        </Popover.Content>
                    </Popover>
                </div>

                {/* Hover trigger */}
                <div className="box">
                    <p className="subtitle is-5">Hover trigger</p>
                    <p className="help mb-4">
                        <code>trigger=&quot;hover&quot;</code>: the panel opens when the cursor is over the trigger and closes when it
                        leaves both the trigger and the panel. A click on the trigger does nothing. The keyboard focus on the trigger opens
                        it as well: it closes when both the cursor and the focus have left the trigger and the panel.
                    </p>
                    <div className="is-flex is-align-items-center" style={{ gap: "4rem", flexWrap: "wrap" }}>
                        <Popover trigger={PopoverTriggerType.Hover} width={280}>
                            <Popover.Trigger>
                                <button type="button" className="button is-link is-light">
                                    Hover to reveal the card
                                </button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>
                                    The card is shown while the cursor is over the trigger or over the card itself — move the cursor onto
                                    it.
                                </p>
                            </Popover.Content>
                        </Popover>

                        <Popover trigger={PopoverTriggerType.Hover} width={320} openDelay={200} closeDelay={400}>
                            <Popover.Trigger>
                                <span className="icon is-large" style={{ fontSize: "2rem", cursor: "pointer" }}>
                                    👤
                                </span>
                            </Popover.Trigger>
                            <Popover.Content>
                                <div className="is-flex is-align-items-center mb-2" style={{ gap: "0.75rem" }}>
                                    <span className="icon is-large" style={{ fontSize: "2rem" }}>
                                        👤
                                    </span>
                                    <div>
                                        <p className="is-size-6 has-text-weight-bold">Alice Johnson</p>
                                        <p className="is-size-7 has-text-grey">alice@example.com</p>
                                    </div>
                                </div>
                                <p className="is-size-7 mb-3">Role: Administrator. Last login: today.</p>
                                <div className="buttons">
                                    <button type="button" className="button is-small is-primary">
                                        Message
                                    </button>
                                    <button type="button" className="button is-small is-light">
                                        Profile
                                    </button>
                                </div>
                            </Popover.Content>
                        </Popover>
                    </div>
                </div>

                {/* Delays */}
                <div className="box">
                    <p className="subtitle is-5">Delays</p>
                    <p className="help mb-4">
                        <code>openDelay</code> and <code>closeDelay</code> work with <code>trigger=&quot;hover&quot;</code> only.
                    </p>
                    <div className="is-flex" style={{ gap: "1rem", flexWrap: "wrap" }}>
                        <Popover trigger={PopoverTriggerType.Hover} openDelay={1000}>
                            <Popover.Trigger>
                                <button type="button" className="button is-info is-light">
                                    1000ms open delay
                                </button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Opened after the cursor stayed on the trigger for 1000ms.</p>
                            </Popover.Content>
                        </Popover>

                        <Popover trigger={PopoverTriggerType.Hover} closeDelay={1000}>
                            <Popover.Trigger>
                                <button type="button" className="button is-info is-light">
                                    1000ms close delay
                                </button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Stays for 1000ms after the cursor leaves it.</p>
                            </Popover.Content>
                        </Popover>
                    </div>
                </div>

                {/* Width */}
                <div className="box">
                    <p className="subtitle is-5">Width</p>
                    <p className="help mb-4">
                        <code>width</code>: a number is the width in pixels, a string is a CSS value. Without it the panel is as wide as its
                        content, but not narrower than 160px.
                    </p>
                    <div className="is-flex" style={{ gap: "1rem", flexWrap: "wrap" }}>
                        <Popover width={280}>
                            <Popover.Trigger>
                                <button type="button" className="button is-light">
                                    width={"{280}"}
                                </button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Fixed width of 280 pixels: a long text wraps inside the panel instead of making it wider.</p>
                            </Popover.Content>
                        </Popover>

                        <Popover width="20rem">
                            <Popover.Trigger>
                                <button type="button" className="button is-light">
                                    width=&quot;20rem&quot;
                                </button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Fixed width of 20rem.</p>
                            </Popover.Content>
                        </Popover>

                        <Popover width={120}>
                            <Popover.Trigger>
                                <button type="button" className="button is-light">
                                    width={"{120}"}
                                </button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>Narrower than the minimal 160px of a panel without the prop.</p>
                            </Popover.Content>
                        </Popover>

                        <Popover>
                            <Popover.Trigger>
                                <button type="button" className="button is-light">
                                    default
                                </button>
                            </Popover.Trigger>
                            <Popover.Content>
                                <p>
                                    Without <code>width</code> the panel is as wide as its content, but not narrower than 160px.
                                </p>
                            </Popover.Content>
                        </Popover>
                    </div>
                </div>

                {/* Keyboard */}
                <div className="box">
                    <p className="subtitle is-5">Keyboard</p>
                    <p className="help mb-4">
                        The trigger is a real button here: <kbd>Tab</kbd> to it, <kbd>Enter</kbd> or <kbd>Space</kbd>
                        opens the panel and moves the focus into it; the button reports the state through
                        <code>aria-expanded</code> and, while the panel is open, <code>aria-controls</code>.<kbd>Esc</kbd> closes the panel,
                        and the focus comes back to the trigger when it was inside.
                        <kbd>Tab</kbd> past the last control of the panel closes it and moves the focus on from the trigger, as if the panel
                        took no place in the Tab order; <kbd>Shift</kbd> + <kbd>Tab</kbd>
                        from the first control returns to the trigger. Opened with a mouse click, the panel gets no focus: it is rendered at
                        the end of the page, so <kbd>Tab</kbd> from the trigger goes to the next element of the page.
                    </p>
                    <Popover>
                        <Popover.Trigger>
                            <button type="button" className="button is-primary is-light">
                                Open with Enter
                            </button>
                        </Popover.Trigger>
                        <Popover.Content>
                            <div className="p-3" style={{ minWidth: 200 }}>
                                <p className="mb-2">A panel with two controls inside</p>
                                <div className="buttons">
                                    <button type="button" className="button is-small is-light">
                                        First
                                    </button>
                                    <button type="button" className="button is-small is-light">
                                        Second
                                    </button>
                                </div>
                            </div>
                        </Popover.Content>
                    </Popover>
                    <p className="help mt-4 mb-2">
                        A trigger that cannot take the focus by itself, like this tag, is wrapped into a button by the component: the
                        wrapper gets <code>role=&quot;button&quot;</code>, a place in the Tab order and the same Enter / Space activation.
                    </p>
                    <Popover>
                        <Popover.Trigger>
                            <span className="tag is-medium is-info">Text trigger</span>
                        </Popover.Trigger>
                        <Popover.Content>
                            <p>Tab to the tag and press Enter: the focus stays on it, as the panel has no controls.</p>
                        </Popover.Content>
                    </Popover>
                </div>
            </div>
        </section>
    );
};

export default PopoverExamples;
