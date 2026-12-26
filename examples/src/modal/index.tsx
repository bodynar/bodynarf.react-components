import { FC, useState } from "react";

import Modal from "@bodynarf/react.components/components/modal";
import Button from "@bodynarf/react.components/components/button";
import { ButtonStyle, ElementSize } from "@bodynarf/react.components";

const ModalExamples: FC = () => {
    const [basic, setBasic] = useState(false);
    const [withFooter, setWithFooter] = useState(false);
    const [small, setSmall] = useState(false);
    const [medium, setMedium] = useState(false);
    const [large, setLarge] = useState(false);
    const [noClose, setNoClose] = useState(false);
    const [bgClose, setBgClose] = useState(false);
    const [compound, setCompound] = useState(false);
    const [freeContent, setFreeContent] = useState(false);
    const [freeWithBody, setFreeWithBody] = useState(false);
    const [untitled, setUntitled] = useState(false);
    const [enterKey, setEnterKey] = useState(false);
    const [enterCount, setEnterCount] = useState(0);
    const [buttonPresses, setButtonPresses] = useState(0);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Modal</h1>

                <p className="block help">
                    The modal is rendered at the end of <code>body</code>: the page behind it does not scroll and <kbd>Tab</kbd> stays
                    inside the dialog. The focus moves into the dialog when it opens and returns to the element that had it after the dialog
                    closes. <kbd>Escape</kbd> closes the top layer only — a menu or a dialog opened from the modal takes the key first.
                </p>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic (title + actions)</p>
                    <Button style={ButtonStyle.Primary} caption="Open basic modal" onClick={() => setBasic(true)} />
                    {basic ? (
                        <Modal
                            title="Basic Modal"
                            onCloseClick={() => setBasic(false)}
                            actions={[
                                { style: ButtonStyle.Primary, caption: "OK", onClick: () => setBasic(false) },
                                { style: ButtonStyle.Default, caption: "Cancel", onClick: () => setBasic(false) }
                            ]}
                        >
                            <p>This is the modal body content. You can put any React nodes here.</p>
                        </Modal>
                    ) : null}
                </div>

                {/* With footer compound */}
                <div className="box">
                    <p className="subtitle is-5">Compound Header/Body/Footer</p>
                    <p className="help mb-4">
                        The header names the dialog. The × button of the modal is rendered at the end of <code>Modal.Header</code>.
                    </p>
                    <Button style={ButtonStyle.Info} caption="Open compound modal" onClick={() => setCompound(true)} />
                    {compound ? (
                        <Modal onCloseClick={() => setCompound(false)}>
                            <Modal.Header>
                                <strong>Custom Header</strong>
                            </Modal.Header>
                            <Modal.Body>
                                <p>
                                    Using compound <code>Modal.Header</code>, <code>Modal.Body</code>, and <code>Modal.Footer</code> for
                                    full control.
                                </p>
                                <br />
                                <p>This is a separate paragraph in the modal body.</p>
                            </Modal.Body>
                            <Modal.Footer>
                                <Button style={ButtonStyle.Success} caption="Confirm" onClick={() => setCompound(false)} />
                                <Button style={ButtonStyle.Default} caption="Dismiss" onClick={() => setCompound(false)} />
                            </Modal.Footer>
                        </Modal>
                    ) : null}
                </div>

                {/* Slots next to content typed without a wrapper: the content is shown in the body */}
                <div className="box">
                    <p className="subtitle is-5">Slots and free content</p>
                    <p className="help mb-4">
                        Content typed next to <code>Modal.Header</code> and <code>Modal.Footer</code> without <code>Modal.Body</code> is
                        shown in a body of its own. Content typed next to <code>Modal.Body</code> is shown in that body.{" "}
                        <code>actions</code> are not rendered next to the sub-components: the buttons belong in <code>Modal.Footer</code>.
                    </p>
                    <div className="buttons">
                        <Button style={ButtonStyle.Info} caption="Without Modal.Body" onClick={() => setFreeContent(true)} />
                        <Button style={ButtonStyle.Info} caption="Next to Modal.Body" onClick={() => setFreeWithBody(true)} />
                    </div>
                    {freeContent ? (
                        <Modal onCloseClick={() => setFreeContent(false)}>
                            <Modal.Header>
                                <strong>No Modal.Body here</strong>
                            </Modal.Header>
                            <p>
                                This paragraph is typed between <code>Modal.Header</code> and <code>Modal.Footer</code>. It is shown in a
                                body of its own.
                            </p>
                            <Modal.Footer>
                                <Button style={ButtonStyle.Default} caption="Close" onClick={() => setFreeContent(false)} />
                            </Modal.Footer>
                        </Modal>
                    ) : null}
                    {freeWithBody ? (
                        <Modal onCloseClick={() => setFreeWithBody(false)}>
                            <Modal.Header>
                                <strong>Content next to Modal.Body</strong>
                            </Modal.Header>
                            <p>
                                This paragraph is typed before <code>Modal.Body</code>.
                            </p>
                            <Modal.Body>
                                <p>
                                    This one is typed inside <code>Modal.Body</code>.
                                </p>
                            </Modal.Body>
                            <p>And this one is typed after it.</p>
                            <Modal.Footer>
                                <Button style={ButtonStyle.Default} caption="Close" onClick={() => setFreeWithBody(false)} />
                            </Modal.Footer>
                        </Modal>
                    ) : null}
                </div>

                {/* Enter key: onEnterPress stands back for fields and buttons */}
                <div className="box">
                    <p className="subtitle is-5">Enter key</p>
                    <p className="help mb-4">
                        <code>onEnterPress</code> is called by <kbd>Enter</kbd> pressed outside fields and buttons. In the text area the key
                        makes a new line, on the button it presses the button.
                    </p>
                    <Button
                        style={ButtonStyle.Primary}
                        caption="Open modal with onEnterPress"
                        onClick={() => {
                            setEnterCount(0);
                            setButtonPresses(0);
                            setEnterKey(true);
                        }}
                    />
                    {enterKey ? (
                        <Modal
                            title="Press Enter"
                            onCloseClick={() => setEnterKey(false)}
                            onEnterPress={() => setEnterCount((count) => count + 1)}
                        >
                            <p>
                                <code>onEnterPress</code> is called <strong>{enterCount}</strong> {enterCount === 1 ? "time" : "times"}.
                            </p>
                            <div className="field">
                                <label className="label" htmlFor="modal-enter-demo-note">
                                    Note
                                </label>
                                <div className="control">
                                    <textarea
                                        id="modal-enter-demo-note"
                                        className="textarea"
                                        rows={2}
                                        placeholder="Enter makes a new line here"
                                    />
                                </div>
                            </div>
                            <div className="buttons">
                                <button type="button" className="button" onClick={() => setButtonPresses((count) => count + 1)}>
                                    Enter presses the button ({buttonPresses})
                                </button>
                            </div>
                            <p className="help">Press Enter on the dialog itself, outside the field and the button, to call the handler.</p>
                        </Modal>
                    ) : null}
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="buttons">
                        <Button style={ButtonStyle.Default} caption="Small" onClick={() => setSmall(true)} />
                        <Button style={ButtonStyle.Default} caption="Medium" onClick={() => setMedium(true)} />
                        <Button style={ButtonStyle.Default} caption="Large" onClick={() => setLarge(true)} />
                    </div>
                    {small ? (
                        <Modal
                            title="Small Modal"
                            size={ElementSize.Small}
                            onCloseClick={() => setSmall(false)}
                            actions={[{ style: ButtonStyle.Primary, caption: "Close", onClick: () => setSmall(false) }]}
                        >
                            <p>A small-sized modal dialog.</p>
                        </Modal>
                    ) : null}
                    {medium ? (
                        <Modal
                            title="Medium Modal"
                            size={ElementSize.Medium}
                            onCloseClick={() => setMedium(false)}
                            actions={[{ style: ButtonStyle.Primary, caption: "Close", onClick: () => setMedium(false) }]}
                        >
                            <p>A medium-sized modal dialog.</p>
                        </Modal>
                    ) : null}
                    {large ? (
                        <Modal
                            title="Large Modal"
                            size={ElementSize.Large}
                            onCloseClick={() => setLarge(false)}
                            actions={[{ style: ButtonStyle.Primary, caption: "Close", onClick: () => setLarge(false) }]}
                        >
                            <p>A large-sized modal dialog.</p>
                        </Modal>
                    ) : null}
                </div>

                {/* Close on backdrop */}
                <div className="box">
                    <p className="subtitle is-5">Close on Background Click</p>
                    <p className="help mb-4">
                        The backdrop is exposed as a button for assistive technologies as well, named by <code>closeLabel</code>.
                    </p>
                    <Button style={ButtonStyle.Warning} caption="Open (click backdrop to close)" onClick={() => setBgClose(true)} />
                    {bgClose ? (
                        <Modal
                            title="Click outside to close"
                            closeOnBackgroundClick
                            onCloseClick={() => setBgClose(false)}
                            actions={[{ style: ButtonStyle.Default, caption: "Close", onClick: () => setBgClose(false) }]}
                        >
                            <p>Click the dark backdrop area to close this modal.</p>
                        </Modal>
                    ) : null}
                </div>

                {/* Close button hidden */}
                <div className="box">
                    <p className="subtitle is-5">No Close Button</p>
                    <Button style={ButtonStyle.Danger} caption="Open (no X button)" onClick={() => setNoClose(true)} />
                    {noClose ? (
                        <Modal
                            title="No close button"
                            showCloseButton={false}
                            onCloseClick={() => setNoClose(false)}
                            actions={[{ style: ButtonStyle.Danger, caption: "Close via action", onClick: () => setNoClose(false) }]}
                        >
                            <p>This modal hides the default X close button. Use the action button below to close.</p>
                        </Modal>
                    ) : null}
                </div>

                {/* With footer only */}
                <div className="box">
                    <p className="subtitle is-5">Form in Modal</p>
                    <Button style={ButtonStyle.Success} caption="Open form modal" onClick={() => setWithFooter(true)} />
                    {withFooter ? (
                        <Modal
                            title="Edit User"
                            onCloseClick={() => setWithFooter(false)}
                            actions={[
                                { style: ButtonStyle.Success, caption: "Save", onClick: () => setWithFooter(false) },
                                { style: ButtonStyle.Default, caption: "Cancel", onClick: () => setWithFooter(false) }
                            ]}
                        >
                            <div className="field">
                                <label className="label">Name</label>
                                <div className="control">
                                    <input className="input" type="text" placeholder="Jane Smith" />
                                </div>
                            </div>
                            <div className="field">
                                <label className="label">Email</label>
                                <div className="control">
                                    <input className="input" type="email" placeholder="jane@example.com" />
                                </div>
                            </div>
                        </Modal>
                    ) : null}
                </div>

                {/* Without a title: the dialog is named by ariaLabel */}
                <div className="box">
                    <p className="subtitle is-5">Without a title</p>
                    <p className="help mb-4">
                        The header stays for the buttons of the modal even without <code>title</code>. The dialog is named by{" "}
                        <code>ariaLabel</code>. The × and maximize buttons are real buttons, named for screen readers by{" "}
                        <code>closeLabel</code>, <code>maximizeLabel</code> and <code>restoreLabel</code>.
                    </p>
                    <Button style={ButtonStyle.Primary} caption="Open untitled modal" onClick={() => setUntitled(true)} />
                    {untitled ? (
                        <Modal
                            ariaLabel="Keyboard shortcuts"
                            showMaximizeButton
                            onCloseClick={() => setUntitled(false)}
                            actions={[{ style: ButtonStyle.Default, caption: "Close", onClick: () => setUntitled(false) }]}
                        >
                            <p>
                                <kbd>Ctrl+S</kbd> saves, <kbd>Ctrl+Z</kbd> undoes.
                            </p>
                        </Modal>
                    ) : null}
                </div>
            </div>
        </section>
    );
};

export default ModalExamples;
