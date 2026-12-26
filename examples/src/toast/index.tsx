import { FC, useRef, useState } from "react";

import Toast from "@bodynarf/react.components/components/toast";
import Button from "@bodynarf/react.components/components/button";
import { ButtonStyle, ElementColor, ElementPosition } from "@bodynarf/react.components";

type ToastConfig = {
    id: number;
    style?: ElementColor;
    closable?: boolean;
    autoClose?: number;
    fixed?: boolean;
    position?: typeof ElementPosition.Left | typeof ElementPosition.Right;
};

const ToastExamples: FC = () => {
    const [toasts, setToasts] = useState<Array<ToastConfig>>([]);
    const [closeLabel, setCloseLabel] = useState("Close");
    // The counter is kept in a ref: a variable of the component body starts from zero again at every render
    const seq = useRef(0);

    const add = (config: Omit<ToastConfig, "id">) => {
        // The id is taken outside the updater: React may call an updater more than once
        const id = ++seq.current;

        setToasts((prev) => [...prev, { ...config, id }]);
    };

    const remove = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id));

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Toast</h1>

                {/* Inline toasts (not fixed) */}
                <div className="box">
                    <p className="subtitle is-5">Inline Toasts</p>

                    <div className="buttons mb-4">
                        <Button style={ButtonStyle.Default} caption="Default" onClick={() => add({ style: ElementColor.Default })} />
                        <Button style={ButtonStyle.Primary} caption="Primary" onClick={() => add({ style: ElementColor.Primary })} />
                        <Button style={ButtonStyle.Info} caption="Info" onClick={() => add({ style: ElementColor.Info })} />
                        <Button style={ButtonStyle.Success} caption="Success" onClick={() => add({ style: ElementColor.Success })} />
                        <Button style={ButtonStyle.Warning} caption="Warning" onClick={() => add({ style: ElementColor.Warning })} />
                        <Button style={ButtonStyle.Danger} caption="Danger" onClick={() => add({ style: ElementColor.Danger })} />
                    </div>

                    {toasts
                        .filter((t) => !t.fixed && !t.autoClose)
                        .map((t) => (
                            <Toast key={t.id} style={t.style} closable closeLabel={closeLabel} onClose={() => remove(t.id)}>
                                Toast notification ({t.style ?? "default"})
                            </Toast>
                        ))}
                </div>

                {/* Closable */}
                <div className="box">
                    <p className="subtitle is-5">Closable vs Non-closable</p>
                    <Toast style={ElementColor.Info} closable closeLabel={closeLabel} onClose={() => {}}>
                        This toast has a close button. Click X to dismiss.
                    </Toast>
                    <Toast style={ElementColor.Warning}>This toast has no close button.</Toast>

                    <div className="field mt-4">
                        <label className="label">
                            Close button label (<code>closeLabel</code>)
                        </label>
                        <div className="control" style={{ width: "16rem" }}>
                            <input
                                className="input is-small"
                                type="text"
                                value={closeLabel}
                                onChange={(e) => setCloseLabel(e.target.value)}
                            />
                        </div>
                        <p className="help">
                            Accessible name of the × buttons on this page, <code>Close</code> by default. Works only with{" "}
                            <code>closable</code> and <code>onClose</code>: without the handler the × button is not rendered. A toast is a
                            live region (<code>role=&quot;status&quot;</code>): a screen reader announces it when it appears in the page.
                        </p>
                    </div>
                </div>

                {/* Auto-close */}
                <div className="box">
                    <p className="subtitle is-5">Auto-close</p>
                    <Button
                        style={ButtonStyle.Info}
                        caption="Show auto-close toast (3s)"
                        onClick={() => add({ style: ElementColor.Info, closable: true, autoClose: 3000 })}
                    />
                    {toasts
                        .filter((t) => t.autoClose)
                        .map((t) => (
                            <Toast
                                key={t.id}
                                style={t.style}
                                closable
                                closeLabel={closeLabel}
                                autoClose={t.autoClose}
                                onClose={() => remove(t.id)}
                            >
                                This will auto-close in {t.autoClose! / 1000} seconds.
                            </Toast>
                        ))}
                </div>

                {/* Rich content */}
                <div className="box">
                    <p className="subtitle is-5">Rich Content</p>
                    <Toast style={ElementColor.Success}>
                        <strong>Upload complete!</strong>
                        <br />
                        <span>
                            Your file <code>document.pdf</code> (2.4 MB) has been uploaded successfully.
                        </span>
                    </Toast>
                    <Toast style={ElementColor.Danger}>
                        <strong>Error 403</strong>
                        <br />
                        <span>You are not authorized to perform this action. Contact your administrator.</span>
                    </Toast>
                </div>
            </div>
        </section>
    );
};

export default ToastExamples;
