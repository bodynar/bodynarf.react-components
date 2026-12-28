import { ComponentType, FC, LazyExoticComponent, lazy, Suspense } from "react";
import { HashRouter, NavLink, Navigate, Route, Routes } from "react-router-dom";

import ErrorBoundary from "./errorBoundary";

import "./App.scss";

// The groups of the catalog of the components; the hooks make a group of their own
const GROUPS = [
    "Inputs",
    "Buttons and menus",
    "Navigation",
    "Overlays and feedback",
    "Layout",
    "Content display",
    "Data and files",
    "Hooks"
] as const;

type PageGroup = (typeof GROUPS)[number];

type Page = {
    id: string;
    label: string;
    group: PageGroup;
    Component: LazyExoticComponent<ComponentType>;
};

// The code of a page is loaded when its route is opened for the first time
const page = (id: string, label: string, group: PageGroup, load: () => Promise<{ default: ComponentType }>): Page => ({
    id,
    label,
    group,
    Component: lazy(load)
});

const PAGES: Page[] = [
    page("autoComplete", "AutoComplete", "Inputs", () => import("./autoComplete")),
    page("checkbox", "Checkbox", "Inputs", () => import("./checkbox")),
    page("color", "Color", "Inputs", () => import("./color")),
    page("dateInput", "DateInput", "Inputs", () => import("./dateInput")),
    page("dateRangePicker", "DateRangePicker", "Inputs", () => import("./dateRangePicker")),
    page("maskInput", "MaskInput", "Inputs", () => import("./maskInput")),
    page("multiline", "Multiline", "Inputs", () => import("./multiline")),
    page("numberInput", "NumberInput", "Inputs", () => import("./numberInput")),
    page("password", "Password", "Inputs", () => import("./password")),
    page("radioCardGroup", "RadioCardGroup", "Inputs", () => import("./radioCardGroup")),
    page("radioGroup", "RadioGroup", "Inputs", () => import("./radioGroup")),
    page("slider", "Slider", "Inputs", () => import("./slider")),
    page("switch", "Switch", "Inputs", () => import("./switch")),
    page("text", "Text", "Inputs", () => import("./text")),
    page("timePicker", "TimePicker", "Inputs", () => import("./timePicker")),
    page("inputAddons", "Input Addons", "Inputs", () => import("./inputAddons")),

    page("button", "Button", "Buttons and menus", () => import("./button")),
    page("buttonGroup", "ButtonGroup", "Buttons and menus", () => import("./buttonGroup")),
    page("splitButton", "SplitButton", "Buttons and menus", () => import("./splitButton")),
    page("menuButton", "MenuButton", "Buttons and menus", () => import("./menuButton")),
    page("dropdownMenu", "DropdownMenu", "Buttons and menus", () => import("./dropdownMenu")),
    page("toggleButton", "ToggleButton", "Buttons and menus", () => import("./toggleButton")),
    page("toggleButtonGroup", "ToggleButtonGroup", "Buttons and menus", () => import("./toggleButtonGroup")),
    page("floatButton", "FloatButton", "Buttons and menus", () => import("./floatButton")),
    page("actionBar", "ActionBar", "Buttons and menus", () => import("./actionBar")),
    page("burger", "Burger", "Buttons and menus", () => import("./burger")),

    page("breadcrumbs", "Breadcrumbs", "Navigation", () => import("./breadcrumbs")),
    page("paginator", "Paginator", "Navigation", () => import("./paginator")),
    page("tabs", "Tabs", "Navigation", () => import("./tabs")),
    page("stepper", "Stepper", "Navigation", () => import("./stepper")),
    page("timeline", "Timeline", "Navigation", () => import("./timeline")),
    page("tableOfContents", "TableOfContents", "Navigation", () => import("./tableOfContents")),
    page("dropdown", "Dropdown", "Navigation", () => import("./dropdown")),

    page("modal", "Modal", "Overlays and feedback", () => import("./modal")),
    page("confirmDialog", "ConfirmDialog", "Overlays and feedback", () => import("./confirmDialog")),
    page("sidePanel", "SidePanel", "Overlays and feedback", () => import("./sidePanel")),
    page("floatingWindow", "FloatingWindow", "Overlays and feedback", () => import("./floatingWindow")),
    page("floatingPanel", "FloatingPanel", "Overlays and feedback", () => import("./floatingPanel")),
    page("popover", "Popover", "Overlays and feedback", () => import("./popover")),
    page("tooltip", "Tooltip", "Overlays and feedback", () => import("./tooltip")),
    page("contextMenu", "ContextMenu", "Overlays and feedback", () => import("./contextMenu")),
    page("notification", "Notification", "Overlays and feedback", () => import("./notification")),
    page("toast", "Toast", "Overlays and feedback", () => import("./toast")),

    page("card", "Card", "Layout", () => import("./card")),
    page("center", "Center", "Layout", () => import("./center")),
    page("stack", "Stack", "Layout", () => import("./stack")),
    page("toolbar", "Toolbar", "Layout", () => import("./toolbar")),
    page("space", "Space", "Layout", () => import("./space")),
    page("group", "Group", "Layout", () => import("./group")),
    page("flexbox", "Flexbox", "Layout", () => import("./flexbox")),
    page("accordion", "Accordion", "Layout", () => import("./accordion")),
    page("carousel", "Carousel", "Layout", () => import("./carousel")),
    page("menu", "Menu", "Layout", () => import("./menu")),
    page("borderBeam", "BorderBeam", "Layout", () => import("./borderBeam")),

    page("icon", "Icon", "Content display", () => import("./icon")),
    page("tag", "Tag", "Content display", () => import("./tag")),
    page("tagGroup", "TagGroup", "Content display", () => import("./tagGroup")),
    page("chip", "Chip", "Content display", () => import("./chip")),
    page("badge", "Badge", "Content display", () => import("./badge")),
    page("alert", "Alert", "Content display", () => import("./alert")),
    page("progress", "Progress", "Content display", () => import("./progress")),
    page("spinner", "Spinner", "Content display", () => import("./spinner")),
    page("skeleton", "Skeleton", "Content display", () => import("./skeleton")),
    page("emptyState", "EmptyState", "Content display", () => import("./emptyState")),
    page("stat", "Stat", "Content display", () => import("./stat")),
    page("dataList", "DataList", "Content display", () => import("./dataList")),
    page("list", "List", "Content display", () => import("./list")),
    page("rating", "Rating", "Content display", () => import("./rating")),
    page("segmentedControl", "SegmentedControl", "Content display", () => import("./segmentedControl")),
    page("circularMeter", "CircularMeter", "Content display", () => import("./circularMeter")),
    page("semiCircleMeter", "SemiCircleMeter", "Content display", () => import("./semiCircleMeter")),
    page("avatar", "Avatar", "Content display", () => import("./avatar")),
    page("avatarGroup", "AvatarGroup", "Content display", () => import("./avatarGroup")),
    page("imageViewer", "ImageViewer", "Content display", () => import("./imageViewer")),
    page("calendar", "Calendar", "Content display", () => import("./calendar")),

    page("table", "Table", "Data and files", () => import("./table")),
    page("complexTable", "ComplexTable", "Data and files", () => import("./complexTable")),
    page("registry", "Course registry", "Data and files", () => import("./registry")),
    page("treeView", "TreeView", "Data and files", () => import("./treeView")),
    page("dndList", "DndList", "Data and files", () => import("./dndList")),
    page("search", "Search", "Data and files", () => import("./search")),
    page("multiselect", "Multiselect", "Data and files", () => import("./multiselect")),
    page("file", "File Upload", "Data and files", () => import("./file")),
    page("dropzone", "Dropzone", "Data and files", () => import("./dropzone")),
    page("otpInput", "OtpInput", "Data and files", () => import("./otpInput")),

    page("hooks", "Hooks", "Hooks", () => import("./hooks"))
];

const MENU = GROUPS.map((group) => ({ group, pages: PAGES.filter((p) => p.group === group) }));

const PageLoader: FC = () => (
    <section className="section">
        <div className="container">
            <progress className="progress is-small" max={100} aria-label="The page is loading" />
        </div>
    </section>
);

const App: FC = () => (
    <HashRouter>
        <div style={{ display: "flex", height: "100vh" }}>
            {/* Sidebar */}
            <aside
                style={{
                    width: "220px",
                    minWidth: "220px",
                    background: "#f5f5f5",
                    borderRight: "1px solid #dbdbdb",
                    overflowY: "auto",
                    position: "sticky",
                    top: 0,
                    height: "100vh"
                }}
            >
                <div style={{ padding: "16px 12px 8px", fontWeight: 700, fontSize: "1rem", borderBottom: "1px solid #dbdbdb" }}>
                    BBR Components
                </div>
                {MENU.map(({ group, pages }) => (
                    <div key={group}>
                        <div
                            style={{
                                margin: "14px 0 2px",
                                padding: "0 16px",
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                color: "#7a7a7a",
                                textTransform: "uppercase",
                                letterSpacing: "0.05em"
                            }}
                        >
                            {group}
                        </div>
                        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                            {pages.map((p) => (
                                <li key={p.id}>
                                    <NavLink
                                        to={`/${p.id}`}
                                        style={({ isActive }) => ({
                                            display: "block",
                                            width: "100%",
                                            textAlign: "left",
                                            padding: "6px 16px",
                                            textDecoration: "none",
                                            background: isActive ? "#3273dc" : "transparent",
                                            color: isActive ? "#fff" : "#363636",
                                            cursor: "pointer",
                                            fontSize: "0.875rem"
                                        })}
                                    >
                                        {p.label}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </aside>

            {/* Main content */}
            <main style={{ flex: 1, overflowY: "auto" }}>
                <Routes>
                    <Route path="/" element={<Navigate to={`/${PAGES[0].id}`} replace />} />
                    {PAGES.map((p) => (
                        <Route
                            key={p.id}
                            path={`/${p.id}`}
                            element={
                                // A new boundary for every page: an error of one page does not carry over to the next one
                                <ErrorBoundary key={p.id}>
                                    <Suspense fallback={<PageLoader />}>
                                        <p.Component />
                                    </Suspense>
                                </ErrorBoundary>
                            }
                        />
                    ))}
                    <Route path="*" element={<Navigate to={`/${PAGES[0].id}`} replace />} />
                </Routes>
            </main>
        </div>
    </HashRouter>
);

export default App;
