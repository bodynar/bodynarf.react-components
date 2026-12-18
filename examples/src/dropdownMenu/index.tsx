import { FC, useState } from "react";

import DropdownMenu from "@bodynarf/react.components/components/dropdownMenu";
import { DropdownMenuItem } from "@bodynarf/react.components";

/** DropdownMenu examples */
const DropdownMenuExamples: FC = () => {
    const [lastAction, setLastAction] = useState("none");
    const [menuDisabled, setMenuDisabled] = useState(false);
    const [menuEvent, setMenuEvent] = useState("none");

    const fileItems: DropdownMenuItem[] = [
        { key: "file-header", label: "File actions", type: "header" },
        { key: "open", label: "Open", icon: { name: "folder2-open" }, onClick: () => setLastAction("Open") },
        { key: "duplicate", label: "Duplicate", icon: { name: "copy" }, onClick: () => setLastAction("Duplicate") },
        { key: "file-sep", type: "separator" },
        { key: "rename", label: "Rename", onClick: () => setLastAction("Rename") },
        { key: "delete", label: "Delete", icon: { name: "trash3" }, disabled: true }
    ];

    const viewItems: DropdownMenuItem[] = [
        { key: "refresh", label: "Refresh", icon: { name: "arrow-clockwise" }, onClick: () => setLastAction("Refresh") },
        { key: "compact", label: "Compact list", onClick: () => setLastAction("Compact list") },
        { key: "details", label: "Show details", onClick: () => setLastAction("Show details") }
    ];

    return (
        <section className="section">
            <div className="container">
                {/* ── DropdownMenu ─────────────────────────────────────── */}
                <h1 className="title is-3">DropdownMenu</h1>

                <p className="block help">
                    <kbd>Enter</kbd> or <kbd>Space</kbd> on the trigger opens the menu and moves the focus to its first enabled item. The
                    arrow keys, <kbd>Home</kbd> and <kbd>End</kbd> move between the items, <kbd>Enter</kbd> or <kbd>Space</kbd> activates
                    one, <kbd>Escape</kbd> closes the menu and returns the focus to the trigger. The trigger reports the menu to screen
                    readers with <code>aria-haspopup</code>, <code>aria-expanded</code> and <code>aria-controls</code>.
                </p>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <p className="help mb-4">
                        Items with and without icons, a header, a separator and a disabled item. Last action: <strong>{lastAction}</strong>
                    </p>
                    <div className="is-flex" style={{ gap: "1.5rem", flexWrap: "wrap" }}>
                        <DropdownMenu
                            items={fileItems}
                            trigger={
                                <button type="button" className="button is-primary is-light">
                                    File
                                </button>
                            }
                        />
                        <DropdownMenu
                            items={viewItems}
                            trigger={
                                <button type="button" className="button is-info is-light">
                                    <span className="icon">
                                        <i className="bi bi-eye" />
                                    </span>
                                    <span>View</span>
                                </button>
                            }
                        />
                    </div>
                </div>

                {/* Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Disabled</p>
                    <p className="help mb-4">
                        With <code>disabled</code> the popover never opens. A menu that is open closes when <code>disabled</code> is set and
                        stays closed after it is removed. The trigger is not touched: pass a disabled element when it should look locked.
                        Last event: <strong>{menuEvent}</strong>
                    </p>
                    <div className="is-flex is-align-items-center" style={{ gap: "1.5rem", flexWrap: "wrap" }}>
                        <label className="checkbox">
                            <input type="checkbox" checked={menuDisabled} onChange={(e) => setMenuDisabled(e.target.checked)} /> disabled
                        </label>
                        <DropdownMenu
                            disabled={menuDisabled}

                            items={[{ key: "noop", label: "Nothing to see here" }]}
                            trigger={
                                <button type="button" className="button is-light">
                                    Menu
                                </button>
                            }
                            onToggle={(visible) => setMenuEvent(visible ? "opened" : "closed")}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DropdownMenuExamples;
