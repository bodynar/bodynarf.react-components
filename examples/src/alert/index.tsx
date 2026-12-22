import { FC, useState } from "react";

import Alert from "@bodynarf/react.components/components/alert";
import { ElementColor } from "@bodynarf/react.components";

/** All Alert component variations */
const AlertExamples: FC = () => {
    const [infoVisible, setInfoVisible] = useState(true);
    const [successVisible, setSuccessVisible] = useState(true);
    const [warningVisible, setWarningVisible] = useState(true);
    const [dangerVisible, setDangerVisible] = useState(true);
    const [persistentVisible, setPersistentVisible] = useState(true);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Alert</h1>

                {/* ── Colors (no header) ────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">Colors — body only</p>
                    <p className="help mb-4">
                        All <code>ElementColor</code> variants without a header.
                    </p>

                    <Alert style={ElementColor.Default}>
                        <strong>Default</strong> — transparent / neutral alert.
                    </Alert>
                    <Alert style={ElementColor.Primary}>
                        <strong>Primary</strong> — main brand colour.
                    </Alert>
                    <Alert style={ElementColor.Link}>
                        <strong>Link</strong> — blue-violet accent.
                    </Alert>
                    <Alert style={ElementColor.Info}>
                        <strong>Info</strong> — sky-blue informational message.
                    </Alert>
                    <Alert style={ElementColor.Success}>
                        <strong>Success</strong> — operation completed successfully.
                    </Alert>
                    <Alert style={ElementColor.Warning}>
                        <strong>Warning</strong> — proceed with caution.
                    </Alert>
                    <Alert style={ElementColor.Danger}>
                        <strong>Danger</strong> — something went wrong.
                    </Alert>
                </div>

                {/* ── With header ───────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">With header</p>
                    <p className="help mb-4">
                        The <code>header</code> prop renders a <code>.message-header</code> block. Without <code>onClose</code> the header
                        has no × button.
                    </p>
                    <Alert style={ElementColor.Info} header="Information">
                        Your session will expire in 10 minutes. Please save your work.
                    </Alert>
                    <Alert style={ElementColor.Success} header="Done!">
                        The report has been exported and sent to your e-mail.
                    </Alert>
                    <Alert style={ElementColor.Warning} header="Warning">
                        You are about to leave without saving your changes.
                    </Alert>
                    <Alert style={ElementColor.Danger} header="Error">
                        Failed to connect to the server. Check your network connection and try again.
                    </Alert>
                </div>

                {/* ── Header and the close button ────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">Header and the close button</p>
                    <p className="help mb-4">
                        The × button is rendered only when <code>onClose</code> is set. Its accessible name comes from{" "}
                        <code>closeLabel</code> (<code>Close</code> by default). <code>{"closable={false}"}</code> hides the button while
                        the handler stays with the parent.
                    </p>
                    {persistentVisible ? (
                        <Alert
                            style={ElementColor.Primary}
                            header="Persistent notice"
                            closable={false}
                            onClose={() => setPersistentVisible(false)}
                        >
                            This alert cannot be dismissed by the user: the × button is hidden.
                        </Alert>
                    ) : null}
                    <div className="mb-4">
                        <button
                            type="button"
                            className="button is-small"
                            disabled={!persistentVisible}
                            onClick={() => setPersistentVisible(false)}
                        >
                            Hide from the code
                        </button>
                        <button
                            type="button"
                            className="button is-small ml-2"
                            disabled={persistentVisible}
                            onClick={() => setPersistentVisible(true)}
                        >
                            Show again
                        </button>
                    </div>
                    <Alert style={ElementColor.Warning} header="Read-only warning">
                        <code>onClose</code> is not set here, so this header has no × button.
                    </Alert>
                </div>

                {/* ── Controlled visibility ─────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">Controlled visibility</p>
                    <p className="help mb-4">
                        Use <code>onClose</code> to drive visibility from parent state.
                    </p>
                    <div className="mb-4">
                        <button
                            type="button"
                            className="button is-small"
                            onClick={() => {
                                setInfoVisible(true);
                                setSuccessVisible(true);
                                setWarningVisible(true);
                                setDangerVisible(true);
                            }}
                        >
                            Reset all
                        </button>
                    </div>
                    {infoVisible ? (
                        <Alert style={ElementColor.Info} header="Info (closable)" onClose={() => setInfoVisible(false)}>
                            Dismiss this alert using the × button.
                        </Alert>
                    ) : null}
                    {successVisible ? (
                        <Alert style={ElementColor.Success} header="Success (closable)" onClose={() => setSuccessVisible(false)}>
                            Your changes have been saved.
                        </Alert>
                    ) : null}
                    {warningVisible ? (
                        <Alert style={ElementColor.Warning} header="Warning (closable)" onClose={() => setWarningVisible(false)}>
                            Disk usage is above 90%.
                        </Alert>
                    ) : null}
                    {dangerVisible ? (
                        <Alert style={ElementColor.Danger} header="Danger (closable)" onClose={() => setDangerVisible(false)}>
                            Your account has been locked. Contact support.
                        </Alert>
                    ) : null}
                    {!infoVisible && !successVisible && !warningVisible && !dangerVisible && (
                        <p className="has-text-grey">All alerts dismissed.</p>
                    )}
                </div>

                {/* ── Rich content ───────────────────────────────────── */}
                <div className="box">
                    <p className="subtitle is-5">Rich body content</p>
                    <Alert style={ElementColor.Info} header="Deployment checklist">
                        <ul>
                            <li>✅ Run all unit tests</li>
                            <li>✅ Merge feature branch</li>
                            <li>
                                ⬜ Tag release <code>v2.4.0</code>
                            </li>
                            <li>⬜ Notify stakeholders</li>
                        </ul>
                    </Alert>
                </div>
            </div>
        </section>
    );
};

export default AlertExamples;
