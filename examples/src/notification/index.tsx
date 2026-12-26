import { FC, useState } from "react";

import NotificationContainer from "@bodynarf/react.components/components/notification";
import { ElementColor, ElementPosition, NotificationItem, useNotification } from "@bodynarf/react.components";

const COLORS: { color: ElementColor; label: string; cls: string }[] = [
    { color: ElementColor.Primary, label: "Primary", cls: "is-primary" },
    { color: ElementColor.Success, label: "Success", cls: "is-success" },
    { color: ElementColor.Info, label: "Info", cls: "is-info" },
    { color: ElementColor.Warning, label: "Warning", cls: "is-warning" },
    { color: ElementColor.Danger, label: "Danger", cls: "is-danger" }
];

let notifIdSeq = 1;

const NotificationDemo: FC = () => {
    const { add } = useNotification();

    const push = (color: ElementColor, closable: boolean, autoClose?: number) => {
        const item: NotificationItem = {
            id: String(notifIdSeq++),
            content: `Notification #${notifIdSeq - 1}: ${color} ${closable ? "(closable)" : ""} ${autoClose ? `(auto-close ${autoClose}ms)` : ""}`,
            color,
            closable,
            autoClose
        };
        add(item);
    };

    return (
        <div>
            <div className="buttons">
                {COLORS.map(({ color, label, cls }) => (
                    <button key={color} type="button" className={`button is-small ${cls} is-light`} onClick={() => push(color, true, 4000)}>
                        {label}
                    </button>
                ))}
            </div>
            <button type="button" className="button is-small is-light mb-2" onClick={() => push(ElementColor.Primary, false)}>
                Persistent (not closable)
            </button>
        </div>
    );
};

const NotificationExamples: FC = () => {
    const [position, setPosition] = useState<ElementPosition.Left | ElementPosition.Right>(ElementPosition.Right);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Notification</h1>

                <div className="box">
                    <p className="subtitle is-5">Notification container</p>
                    <p className="help mb-4">
                        Colored buttons push a toast. Auto-close is 4 s. The persistent one (last button) has no auto-close and must be
                        dismissed manually. The container is a single live region (<code>aria-live=&quot;polite&quot;</code>): a new
                        notification is announced when it appears. The × button of an entry is named by <code>dismissLabel</code> of the
                        item, <code>Dismiss</code> by default.
                    </p>

                    {/* Position selector */}
                    <div className="is-flex is-align-items-center mb-4" style={{ gap: "0.75rem" }}>
                        <span className="is-size-7 has-text-grey">Position:</span>
                        <div className="buttons are-small">
                            <button
                                type="button"
                                className={`button ${position === ElementPosition.Right ? "is-primary" : "is-light"}`}
                                onClick={() => setPosition(ElementPosition.Right)}
                            >
                                Right
                            </button>
                            <button
                                type="button"
                                className={`button ${position === ElementPosition.Left ? "is-primary" : "is-light"}`}
                                onClick={() => setPosition(ElementPosition.Left)}
                            >
                                Left
                            </button>
                        </div>
                    </div>

                    <NotificationContainer.Provider>
                        <NotificationDemo />
                        <NotificationContainer position={position} maxVisible={5} />
                    </NotificationContainer.Provider>
                </div>
            </div>
        </section>
    );
};

export default NotificationExamples;
