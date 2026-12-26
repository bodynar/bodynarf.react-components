import { FC, useState } from "react";

import Menu from "@bodynarf/react.components/components/menu";
import { MenuSectionConfig } from "@bodynarf/react.components";

const MENU_SECTIONS: MenuSectionConfig[] = [
    {
        id: "general",
        label: "General",
        items: [
            { id: "dashboard", label: "Dashboard", icon: "speedometer2" },
            { id: "analytics", label: "Analytics", icon: "bar-chart-line" }
        ]
    },
    {
        id: "settings",
        label: "Settings",
        items: [
            { id: "profile", label: "Profile", icon: "person-circle" },
            { id: "security", label: "Security", icon: "shield-lock" },
            { id: "billing", label: "Billing", icon: "credit-card", disabled: true }
        ]
    },
    {
        id: "account",
        items: [{ id: "logout", label: "Log out", icon: "box-arrow-right" }]
    }
];

const MenuExamples: FC = () => {
    const [activeItem, setActiveItem] = useState("dashboard");
    const [menuClicks, setMenuClicks] = useState(0);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Menu</h1>

                {/* Basic menu */}
                <div className="box">
                    <p className="subtitle is-5">Navigation menu with sections</p>
                    <p className="help mb-4">
                        Controlled via <code>activeItemId</code> / <code>onItemClick</code>. &quot;Billing&quot; is disabled. The active
                        item reports itself with <code>aria-current=&quot;page&quot;</code>. An item with <code>href</code> is a link; an
                        item without it (<code>Log out</code>) is a <code>&lt;button&gt;</code> that only calls <code>onItemClick</code>.
                        Only a disabled item reports <code>aria-disabled</code>. A section is keyed by <code>id</code>, then by its label.{" "}
                        <code>onClick</code> of the menu receives every click inside it.
                    </p>
                    <div className="columns">
                        <div className="column is-narrow" style={{ minWidth: 220 }}>
                            <Menu
                                sections={MENU_SECTIONS}
                                activeItemId={activeItem}
                                onItemClick={setActiveItem}
                                onClick={() => setMenuClicks(menuClicks + 1)}
                            />
                        </div>
                        <div className="column">
                            <div className="notification is-light">
                                Active item: <strong>{activeItem}</strong>; clicks inside the menu: <strong>{menuClicks}</strong>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Menu without labels */}
                <div className="box">
                    <p className="subtitle is-5">Single section without section label</p>
                    <div style={{ maxWidth: 200 }}>
                        <Menu
                            sections={[
                                {
                                    items: [
                                        { id: "new", label: "New file", icon: "file-plus" },
                                        { id: "open", label: "Open", icon: "folder2-open" },
                                        { id: "save", label: "Save", icon: "floppy" },
                                        { id: "export", label: "Export…", icon: "box-arrow-up" }
                                    ]
                                }
                            ]}
                            activeItemId="new"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MenuExamples;
