import { FC, useState } from "react";

import Accordion from "@bodynarf/react.components/components/accordion";
import { ElementColor, ElementSize, Icon } from "@bodynarf/react.components";

/** A button inside an accordion header: it handles its own clicks and does not toggle the panel */
const HeaderCounter: FC = () => {
    const [clicks, setClicks] = useState(0);

    return (
        <button type="button" className="button is-small is-white ml-2" onClick={() => setClicks(clicks + 1)}>
            Archive ({clicks})
        </button>
    );
};

const AccordionExamples: FC = () => {
    const [expanded, setExpanded] = useState(false);
    const [followExpanded, setFollowExpanded] = useState(true);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Accordion</h1>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Colors</p>
                    <Accordion>
                        <Accordion.Header>Default (no color)</Accordion.Header>
                        <p>This is the default accordion panel without any color modifier.</p>
                    </Accordion>
                    <Accordion style={ElementColor.Primary}>
                        <Accordion.Header>Primary</Accordion.Header>
                        <p>Primary colored accordion.</p>
                    </Accordion>
                    <Accordion style={ElementColor.Info}>
                        <Accordion.Header>Info</Accordion.Header>
                        <p>Info colored accordion.</p>
                    </Accordion>
                    <Accordion style={ElementColor.Success}>
                        <Accordion.Header>Success</Accordion.Header>
                        <p>Success colored accordion.</p>
                    </Accordion>
                    <Accordion style={ElementColor.Warning}>
                        <Accordion.Header>Warning</Accordion.Header>
                        <p>Warning colored accordion.</p>
                    </Accordion>
                    <Accordion style={ElementColor.Danger}>
                        <Accordion.Header>Danger</Accordion.Header>
                        <p>Danger colored accordion.</p>
                    </Accordion>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <Accordion size={ElementSize.Small} style={ElementColor.Primary}>
                        <Accordion.Header>Small</Accordion.Header>
                        <p>Small size accordion.</p>
                    </Accordion>
                    <Accordion size={ElementSize.Normal} style={ElementColor.Primary}>
                        <Accordion.Header>Normal (default)</Accordion.Header>
                        <p>Normal size accordion.</p>
                    </Accordion>
                    <Accordion size={ElementSize.Medium} style={ElementColor.Primary}>
                        <Accordion.Header>Medium</Accordion.Header>
                        <p>Medium size accordion.</p>
                    </Accordion>
                    <Accordion size={ElementSize.Large} style={ElementColor.Primary}>
                        <Accordion.Header>Large</Accordion.Header>
                        <p>Large size accordion.</p>
                    </Accordion>
                </div>

                {/* Default expanded */}
                <div className="box">
                    <p className="subtitle is-5">Default Expanded</p>
                    <Accordion>
                        <Accordion.Header>Collapsed by default</Accordion.Header>
                        <p>This panel starts collapsed (default behavior).</p>
                    </Accordion>
                    <Accordion defaultExpanded style={ElementColor.Info}>
                        <Accordion.Header>Expanded by default</Accordion.Header>
                        <p>
                            This panel starts expanded thanks to <code>defaultExpanded</code> prop.
                        </p>
                    </Accordion>
                </div>

                {/* onToggle callback */}
                <div className="box">
                    <p className="subtitle is-5">onToggle Callback</p>
                    <p className="help mb-4">
                        The handler is called only when the user toggles the panel, never on the mount. It receives <code>true</code> when
                        the panel has just collapsed.
                    </p>
                    <Accordion style={ElementColor.Warning} onToggle={(collapsed) => console.log("Accordion collapsed:", collapsed)}>
                        <Accordion.Header>Toggle me</Accordion.Header>
                        <p>Open the browser console and toggle this accordion to see the callback fired.</p>
                    </Accordion>
                </div>

                {/* defaultExpanded changed after the mount */}
                <div className="box">
                    <p className="subtitle is-5">defaultExpanded Changed After The Mount</p>
                    <p className="help mb-4">
                        Without <code>expanded</code> the panel keeps its state itself and follows a later change of{" "}
                        <code>defaultExpanded</code> both ways: the panel also collapses.
                    </p>
                    <div className="buttons mb-3">
                        <button type="button" className="button" onClick={() => setFollowExpanded(!followExpanded)}>
                            {followExpanded ? "Set defaultExpanded to false" : "Set defaultExpanded to true"}
                        </button>
                    </div>
                    <Accordion defaultExpanded={followExpanded} style={ElementColor.Success}>
                        <Accordion.Header>Follows defaultExpanded</Accordion.Header>
                        <p>
                            <code>defaultExpanded</code> is <code>{String(followExpanded)}</code> now.
                        </p>
                    </Accordion>
                </div>

                {/* Controlled state */}
                <div className="box">
                    <p className="subtitle is-5">Controlled State (expanded)</p>
                    <p className="help mb-4">
                        With <code>expanded</code> the panel follows the prop. The header keeps working: it calls <code>onToggle</code>, and
                        the parent changes the prop. The button of the current state is disabled: there is nothing to change.
                    </p>
                    <div className="buttons mb-3">
                        <button
                            type="button"
                            className="button"
                            disabled={expanded}
                            title={expanded ? "The panel is already expanded" : undefined}
                            onClick={() => setExpanded(true)}
                        >
                            Expand
                        </button>
                        <button
                            type="button"
                            className="button"
                            disabled={!expanded}
                            title={!expanded ? "The panel is already collapsed" : undefined}
                            onClick={() => setExpanded(false)}
                        >
                            Collapse
                        </button>
                    </div>
                    <Accordion expanded={expanded} onToggle={(collapsed) => setExpanded(!collapsed)}>
                        <Accordion.Header>Controlled panel</Accordion.Header>
                        <p>
                            <code>expanded</code> is <code>{String(expanded)}</code>. Click the header: the panel is toggled by the prop,
                            not by the component.
                        </p>
                    </Accordion>
                </div>

                {/* Rich content */}
                <div className="box">
                    <p className="subtitle is-5">Rich Content</p>
                    <Accordion style={ElementColor.Link}>
                        <Accordion.Header>System Information</Accordion.Header>
                        <table className="table is-narrow is-fullwidth">
                            <tbody>
                                <tr>
                                    <td>
                                        <strong>OS</strong>
                                    </td>
                                    <td>Windows 11</td>
                                </tr>
                                <tr>
                                    <td>
                                        <strong>Node</strong>
                                    </td>
                                    <td>v22.14.0</td>
                                </tr>
                                <tr>
                                    <td>
                                        <strong>React</strong>
                                    </td>
                                    <td>18.x</td>
                                </tr>
                            </tbody>
                        </table>
                    </Accordion>
                    <Accordion style={ElementColor.Success}>
                        <Accordion.Header>Release Notes v2.0</Accordion.Header>
                        <ul>
                            <li>New accordion component</li>
                            <li>Improved color system</li>
                            <li>Performance optimizations</li>
                        </ul>
                    </Accordion>
                </div>

                {/* Custom header (Accordion.Header) */}
                <div className="box">
                    <p className="subtitle is-5">Custom Header (Accordion.Header)</p>
                    <p className="help mb-2">
                        The <code>Accordion.Header</code> slot renders arbitrary content in the header: a plain text or any markup.
                    </p>
                    <p className="help mb-2">
                        Headers are keyboard-operable: Tab to a header, then press Enter or Space to toggle the panel. A control inside the
                        header (a button, a link, an input) keeps its own click and keys and does not toggle the panel.
                    </p>
                    <Accordion style={ElementColor.Primary}>
                        <Accordion.Header>
                            <span className="icon is-small mr-1">
                                <Icon name="gear" />
                            </span>
                            <span>Settings</span>
                        </Accordion.Header>
                        <p>Header rendered from custom content (icon + text).</p>
                    </Accordion>
                    <Accordion style={ElementColor.Info}>
                        <Accordion.Header>Plain text in the slot</Accordion.Header>
                        <p>The slot takes a plain text as well as markup.</p>
                    </Accordion>
                    <Accordion style={ElementColor.Success}>
                        <>
                            <Accordion.Header>
                                <span>Header inside a fragment</span>
                            </Accordion.Header>
                            <p>The header sits inside a fragment together with the content: it is still found and rendered.</p>
                        </>
                    </Accordion>
                    <Accordion style={ElementColor.Danger}>
                        <Accordion.Header>
                            <span>Draft #48</span>
                            <HeaderCounter />
                        </Accordion.Header>
                        <p>
                            The button in the header counts its own clicks: click it or press Enter on it, the panel stays as it is. The
                            panel is toggled by the rest of the header.
                        </p>
                    </Accordion>
                </div>
            </div>
        </section>
    );
};

export default AccordionExamples;
