import { FC } from "react";

import Icon from "@bodynarf/react.components/components/icon";
import { ElementSize } from "@bodynarf/react.components";

// Bootstrap Icons names (bundled with Bulma/BBR)
const ICON_NAMES = [
    "house",
    "person",
    "gear",
    "bell",
    "search",
    "star",
    "heart",
    "trash",
    "pencil",
    "check-lg",
    "x-lg",
    "plus-lg",
    "arrow-left",
    "arrow-right",
    "arrow-up",
    "arrow-down",
    "box-arrow-right",
    "floppy",
    "cloud-upload",
    "download",
    "calendar",
    "clock",
    "envelope",
    "telephone",
    "lock",
    "unlock",
    "eye",
    "eye-slash",
    "info-circle",
    "exclamation-triangle",
    "question-circle",
    "check-circle",
    "x-circle",
    "dash-circle"
];

const IconExamples: FC = () => (
    <section className="section">
        <div className="container">
            <h1 className="title is-3">Icon</h1>

            {/* Gallery */}
            <div className="box">
                <p className="subtitle is-5">Icon Gallery</p>
                <p className="help mb-4">All icon names are Bootstrap Icons names.</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
                    {ICON_NAMES.map((name) => (
                        <div key={name} style={{ textAlign: "center", width: "80px" }}>
                            <Icon name={name} />
                            <p className="help mt-1" style={{ fontSize: "0.65rem", wordBreak: "break-all" }}>
                                {name}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Sizes */}
            <div className="box">
                <p className="subtitle is-5">Sizes</p>
                <div className="is-flex is-align-items-center" style={{ gap: "24px" }}>
                    <div style={{ textAlign: "center" }}>
                        <Icon name="star" size={ElementSize.Small} />
                        <p className="help">Small</p>
                    </div>
                    <div style={{ textAlign: "center" }}>
                        <Icon name="star" size={ElementSize.Normal} />
                        <p className="help">Normal</p>
                    </div>
                    <div style={{ textAlign: "center" }}>
                        <Icon name="star" size={ElementSize.Medium} />
                        <p className="help">Medium</p>
                    </div>
                    <div style={{ textAlign: "center" }}>
                        <Icon name="star" size={ElementSize.Large} />
                        <p className="help">Large</p>
                    </div>
                </div>
            </div>

            {/* Accessible name */}
            <div className="box">
                <p className="subtitle is-5">Accessible name</p>
                <p className="help mb-3">
                    An icon is decorative by default: it is hidden from screen readers (<code>ariaHidden</code> is <code>true</code> by
                    default). An icon that carries a meaning on its own gets a name in <code>ariaLabel</code> — it is announced as an image
                    with that name. Set <code>ariaHidden=&#123;true&#125;</code> to silence a named icon on purpose.
                </p>
                <div className="is-flex is-align-items-center" style={{ gap: "16px" }}>
                    <Icon name="check-circle" className="has-text-success" ariaLabel="Approved" />
                    <Icon name="exclamation-triangle" className="has-text-warning" ariaLabel="Attention needed" />
                    <Icon name="info-circle" className="has-text-info" ariaLabel="Information" />
                </div>
            </div>

            {/* Clickable icon */}
            <div className="box">
                <p className="subtitle is-5">Clickable</p>
                <p className="help mb-3">
                    An icon with <code>onClick</code> is a real <code>&lt;button type=&quot;button&quot;&gt;</code> with the{" "}
                    <code>is-clickable</code> class: Tab to it, then Enter or Space; the focus ring marks the keyboard focus. It needs a
                    name — <code>ariaLabel</code>, or <code>title</code> when the first is not set. <code>ariaHidden</code> is not applied
                    to it: a control is never hidden.
                </p>
                <div className="is-flex" style={{ gap: "16px" }}>
                    <Icon name="pencil" ariaLabel="Edit" onClick={() => alert("Edit clicked")} />
                    <Icon name="trash" ariaLabel="Delete" onClick={() => alert("Delete clicked")} />
                    <Icon name="star" ariaLabel="Star" onClick={() => alert("Star clicked")} />
                    <Icon name="envelope" title="Send email" onClick={() => alert("Mail clicked")} />
                </div>
            </div>

            {/* With className */}
            <div className="box">
                <p className="subtitle is-5">Custom className (color via Bulma)</p>
                <div className="is-flex" style={{ gap: "16px" }}>
                    <Icon name="heart" className="has-text-danger" />
                    <Icon name="check-circle" className="has-text-success" />
                    <Icon name="exclamation-triangle" className="has-text-warning" />
                    <Icon name="info-circle" className="has-text-info" />
                    <Icon name="star" className="has-text-primary" />
                </div>
            </div>
        </div>
    </section>
);

export default IconExamples;
