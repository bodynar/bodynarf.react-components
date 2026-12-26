import { FC, useState } from "react";

import Tabs from "@bodynarf/react.components/components/tabs";
import { ElementPosition, ElementSize, TabItem, TabsStyle } from "@bodynarf/react.components";

const TABS: Array<TabItem> = [
    { id: "overview", caption: "Overview" },
    { id: "details", caption: "Details" },
    { id: "history", caption: "History" },
    { id: "settings", caption: "Settings" }
];

const ICON_TABS: Array<TabItem> = [
    { id: "home", caption: "Home", icon: { name: "house" } },
    { id: "profile", caption: "Profile", icon: { name: "person" } },
    { id: "messages", caption: "Messages", icon: { name: "envelope" } },
    { id: "settings", caption: "Settings", icon: { name: "gear" } }
];

const CONTENT: Record<string, string> = {
    overview: "This is the Overview tab content.",
    details: "Detailed information goes here.",
    history: "Historical data and logs.",
    settings: "Configure your preferences here.",
    home: "Welcome home!",
    profile: "Your profile information.",
    messages: "You have 3 unread messages."
};

const TabsExamples: FC = () => {
    const [activeId1, setActiveId1] = useState<string | undefined>(undefined);
    const [activeId2, setActiveId2] = useState(ICON_TABS[0].id);
    const [activeId3, setActiveId3] = useState(TABS[0].id);
    const [activeId4, setActiveId4] = useState(TABS[0].id);
    const [controlledId, setControlledId] = useState(TABS[0].id);
    const [items, setItems] = useState(TABS);
    const [removedActiveId, setRemovedActiveId] = useState<string | undefined>(undefined);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Tabs</h1>

                <p className="block help">
                    Tab reaches the active tab only. With a tab focused, ← and → move to the neighbouring tab and activate it, Home and End
                    go to the first and the last tab; the edges do not wrap.
                </p>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <p className="help mb-2">
                        The active tab is kept by the component. <code>onActiveItemChange</code> is optional: here it only stores the active
                        tab to show its content.
                    </p>
                    <Tabs items={TABS} onActiveItemChange={(item) => setActiveId1(item.id)} />
                    <div className="content mt-3">
                        <p>{CONTENT[activeId1 ?? "overview"]}</p>
                    </div>
                </div>

                {/* With icons */}
                <div className="box">
                    <p className="subtitle is-5">With Icons</p>
                    <Tabs items={ICON_TABS} activeId={activeId2} onActiveItemChange={(item) => setActiveId2(item.id)} />
                    <div className="content mt-3">
                        <p>{CONTENT[activeId2]}</p>
                    </div>
                </div>

                {/* Styles */}
                <div className="box">
                    <p className="subtitle is-5">Styles</p>
                    <p className="help mb-2">Default</p>
                    <Tabs items={TABS} />
                    <p className="help mt-3 mb-2">Boxed</p>
                    <Tabs items={TABS} defaultActive={TABS[1]} style={TabsStyle.boxed} />
                    <p className="help mt-3 mb-2">Radio Button (toggle)</p>
                    <Tabs items={TABS} defaultActive={TABS[2]} style={TabsStyle.radioButton} />
                    <p className="help mt-3 mb-2">Radio Button Rounded</p>
                    <Tabs items={TABS} defaultActive={TABS[3]} style={TabsStyle.radioButtonRounded} />
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map((size) => (
                        <div key={size} className="mb-3">
                            <p className="help mb-1">{size}</p>
                            <Tabs items={TABS} size={size} />
                        </div>
                    ))}
                </div>

                {/* Positions */}
                <div className="box">
                    <p className="subtitle is-5">Positions</p>
                    <p className="help mb-2">Left (default)</p>
                    <Tabs items={TABS} activeId={activeId3} onActiveItemChange={(item) => setActiveId3(item.id)} />
                    <p className="help mt-3 mb-2">Center</p>
                    <Tabs
                        items={TABS}
                        activeId={activeId3}
                        position={ElementPosition.Center}
                        onActiveItemChange={(item) => setActiveId3(item.id)}
                    />
                    <p className="help mt-3 mb-2">Right</p>
                    <Tabs
                        items={TABS}
                        activeId={activeId3}
                        position={ElementPosition.Right}
                        onActiveItemChange={(item) => setActiveId3(item.id)}
                    />
                    <p className="help mt-3">
                        The three panels share one active tab: the <code>activeId</code> of the parent.
                    </p>
                </div>

                {/* Full width */}
                <div className="box">
                    <p className="subtitle is-5">Full Width</p>
                    <Tabs items={TABS} activeId={activeId4} fullWidth onActiveItemChange={(item) => setActiveId4(item.id)} />
                </div>

                {/* Controlled state */}
                <div className="box">
                    <p className="subtitle is-5">Controlled State (activeId)</p>
                    <p className="help mb-4">
                        With <code>activeId</code> the active tab follows the prop. A click and the keys report the new tab through{" "}
                        <code>onActiveItemChange</code> and change nothing until the prop changes. The button of the current tab is
                        disabled.
                    </p>
                    <div className="buttons mb-3">
                        {TABS.map(({ id, caption }) => (
                            <button
                                key={id}
                                type="button"
                                className="button"
                                disabled={id === controlledId}
                                title={id === controlledId ? "The tab is already active" : undefined}
                                onClick={() => setControlledId(id)}
                            >
                                {caption}
                            </button>
                        ))}
                    </div>
                    <Tabs items={items} activeId={controlledId} onActiveItemChange={(item) => setControlledId(item.id)} />
                    <div className="content mt-3">
                        <p>{CONTENT[controlledId]}</p>
                    </div>
                </div>

                {/* A removed tab */}
                <div className="box">
                    <p className="subtitle is-5">Removed Tab</p>
                    <p className="help mb-4">
                        The active tab is removed from <code>items</code>: the first one becomes active and is reported. The component keeps
                        the active tab itself here: there is no <code>activeId</code>.
                    </p>
                    <div className="buttons mb-3">
                        {items.map(({ id, caption }) => (
                            <button
                                key={id}
                                type="button"
                                className="button"
                                disabled={items.length === 1}
                                title={items.length === 1 ? "The last tab stays" : undefined}
                                onClick={() => setItems(items.filter((item) => item.id !== id))}
                            >
                                Remove {caption}
                            </button>
                        ))}
                        <button
                            type="button"
                            className="button"
                            disabled={items.length === TABS.length}
                            title={items.length === TABS.length ? "Every tab is in place" : undefined}
                            onClick={() => setItems(TABS)}
                        >
                            Restore the tabs
                        </button>
                    </div>
                    <Tabs items={items} onActiveItemChange={(item) => setRemovedActiveId(item.id)} />
                    <p className="help mt-3">
                        Active tab: <code>{removedActiveId}</code>
                    </p>
                </div>
            </div>
        </section>
    );
};

export default TabsExamples;
