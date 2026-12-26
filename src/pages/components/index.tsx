import { MenuItem } from "../routing";

import Icon from "./icon";
import Accordion from "./accordion";
import Alert from "./alert";
import Animations from "./animations";
import Avatar from "./avatar";
import Badge from "./badge";
import Button from "./button";
import Calendar from "./calendar";
import Card from "./card";
import Carousel from "./carousel";
import Chip from "./chip";
import ConfirmDialog from "./confirmDialog";
import ContextMenu from "./contextMenu";
import DateRangePicker from "./dateRangePicker";
import Dropdown from "./dropdown";
import EmptyState from "./emptyState";
import File from "./file";
import ImageViewer from "./imageViewer";
import Menu from "./menu";
import ModalWrapper from "./modalWrapper";
import Multiselect from "./multiselect";
import Notification from "./notification";
import Paginator from "./paginator";
import Popover from "./popover";
import Progress from "./progress";
import Rating from "./rating";
import Search from "./search";
import SegmentedControl from "./segmentedControl";
import SidePanel from "./sidePanel";
import Skeleton from "./skeleton";
import Spinner from "./spinner";
import SplitButton from "./splitButton";
import Stat from "./stat";
import Stepper from "./stepper";
import Table from "./table";
import Tabs from "./tabs";
import Tag from "./tag";
import TagGroup from "./tagGroup";
import Timeline from "./timeline";
import Toast from "./toast";
import Tooltip from "./tooltip";
import Breadcrumbs from "./breadcrumbs";
import ComplexTable from "./complexTable";
import MenuButton from "./menuButton";
import TreeView from "./treeView";
import Center from "./center";
import Stack from "./stack";
import ButtonGroup from "./buttonGroup";
import ToggleButton from "./toggleButton";
import FloatButton from "./floatButton";
import CircularMeter from "./circularMeter";
import AvatarGroup from "./avatarGroup";
import RadioCardGroup from "./radioCardGroup";
import DropdownMenu from "./dropdownMenu";
import DndList from "./dndList";
import Dropzone from "./dropzone";
import TableOfContents from "./tableOfContents";
import ActionBar from "./actionBar";

import ExamplePage from "@app/sharedComponents/examplePage";
import GroupExample from "./group/example";
import groupSource from "./group/example.tsx?raw";
import FlexboxExample from "./flexbox/example";
import flexboxSource from "./flexbox/example.tsx?raw";
import SpaceExample from "./space/example";
import spaceSource from "./space/example.tsx?raw";
import BurgerExample from "./burger/example";
import burgerSource from "./burger/example.tsx?raw";
import ToolbarExample from "./toolbar/example";
import toolbarSource from "./toolbar/example.tsx?raw";
import DataListExample from "./dataList/example";
import dataListSource from "./dataList/example.tsx?raw";
import ListExample from "./list/example";
import listSource from "./list/example.tsx?raw";
import SemiCircleMeterExample from "./semiCircleMeter/example";
import semiCircleMeterSource from "./semiCircleMeter/example.tsx?raw";
import FloatingPanelExample from "./floatingPanel/example";
import floatingPanelSource from "./floatingPanel/example.tsx?raw";
import FloatingWindowExample from "./floatingWindow/example";
import floatingWindowSource from "./floatingWindow/example.tsx?raw";

const components: MenuItem = {
    name: "component-group",
    caption: "Components",
    path: "/components",
    icon: "bi-box-seam",
    description: "Ready-made React components styled with Bulma, from a button to a table",
    keywords: ["react"],
    children: [
        {
            path: "/components/group",
            caption: "Group",
            description: "Horizontal rows with wrapping and shared space",
            component: (
                <ExamplePage
                    name="Group"
                    caption="Row alignment"
                    description={"Items are centered vertically and wrap by default. Numeric gaps use rem. Use gap=\"8px\" to keep the old spacing. Enable grow for equal shares and set preventGrowOverflow={false} to let content widths influence them."}
                    example={GroupExample}
                    source={groupSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/flexbox",
            caption: "Flexbox",
            description: "Flex layout with separate row and column gaps",
            component: (
                <ExamplePage
                    name="Flexbox"
                    caption="Wrapping labels"
                    description="Use direction to change the axis. The defaults are row, stretch and nowrap, with no gap. Resize the container to see the labels wrap. Numeric gaps use rem."
                    example={FlexboxExample}
                    source={flexboxSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/space",
            caption: "Space",
            description: "An empty block with explicit height or width",
            component: (
                <ExamplePage
                    name="Space"
                    caption="Vertical space"
                    description="Set h for height and w for width. A number means pixels here. Use a CSS string for rem or a percentage. Use Stack or Group for even spacing between all siblings."
                    example={SpaceExample}
                    source={spaceSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/burger",
            caption: "Burger",
            description: "Menu toggle with a controlled open state",
            component: (
                <ExamplePage
                    name="Burger"
                    caption="Toggle navigation"
                    description="Pass opened to reflect the state in aria-expanded. Choose a stable accessible name with ariaLabel. The parent decides what to show when the button is pressed."
                    example={BurgerExample}
                    source={burgerSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/toolbar",
            caption: "Toolbar",
            description: "Group related controls with dividers",
            component: (
                <ExamplePage
                    name="Toolbar"
                    caption="Formatting tools"
                    description="Give the toolbar an accessible name. Toolbar.Divider separates actions. Switch orientation to vertical for a column. Use Tab and the arrow keys to navigate the controls."
                    example={ToolbarExample}
                    source={toolbarSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/dataList",
            caption: "Data List",
            description: "Label and value pairs with optional dividers",
            component: (
                <ExamplePage
                    name="DataList"
                    caption="Record summary"
                    description={"Each Item contains a Label and a Value. For a narrow column, use orientation=\"vertical\" to place each label above its value."}
                    example={DataListExample}
                    source={dataListSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/list",
            caption: "List",
            description: "Ordered and unordered lists with optional icons",
            component: (
                <ExamplePage
                    name="List"
                    caption="Continue numbering"
                    description={"Use List.Item for each entry. An ordered list can start from a given number. Use type=\"unordered\" for a bulleted list or nest a List inside an item."}
                    example={ListExample}
                    source={listSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/semiCircleMeter",
            caption: "Semi Circle Meter",
            description: "Read-only progress on a half circle",
            component: (
                <ExamplePage
                    name="SemiCircleMeter"
                    caption="Custom range"
                    description={"The arc maps value to the range between min and max. The step controls precision. Place {value} in the caption and reverse the arc with fillDirection=\"right-to-left\"."}
                    example={SemiCircleMeterExample}
                    source={semiCircleMeterSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/floatingPanel",
            caption: "Floating Panel",
            description: "Non-modal panel fixed near a screen edge",
            component: (
                <ExamplePage
                    name="FloatingPanel"
                    caption="Open a panel"
                    description="The parent controls opened. Pass onClose to handle Escape and enable withCloseButton for a visible close action. Set position to a corner or offsets in pixels."
                    example={FloatingPanelExample}
                    source={floatingPanelSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/floatingWindow",
            caption: "Floating Window",
            description: "Draggable window with viewport constraints",
            component: (
                <ExamplePage
                    name="FloatingWindow"
                    caption="Drag the header"
                    description="Drag the title bar and try moving beyond the viewport. Set axis to x or y for one direction. Unmount the window on close. A custom FloatingWindow.Header can include FloatingWindow.Close."
                    example={FloatingWindowExample}
                    source={floatingWindowSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/components/icon",
            caption: "Icon",
            description: "Bootstrap Icons glyph by name without the bi- prefix, sizes, onClick",
            keywords: ["symbol"],
            component: <Icon />,
            createVersion: "0.1",
        },
        {
            path: "/components/accordion",
            caption: "Accordion",
            description: "Collapsible panel with a caption or Header slot, sizes, colors, onToggle",
            keywords: ["collapse", "expandable"],
            component: <Accordion />,
            createVersion: "1.6",
            updateVersion: "1.16",
        },
        {
            path: "/components/button",
            caption: "Button",
            description: "Button with Bulma colors, sizes, icons, light, outlined and rounded",
            component: <Button />,
            createVersion: "0.1",
            updateVersion: "2.0",
        },
        {
            path: "/components/tag",
            caption: "Tag",
            description: "Category label with colors, light, outlined, icons and onRemove",
            component: <Tag />,
            createVersion: "1.5",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/components/dropdown",
            caption: "Dropdown",
            description: "Single-choice list behind a button, fully controlled, with search and deselect",
            keywords: ["listbox", "select"],
            component: <Dropdown />,
            createVersion: "0.1",
            updateVersion: "2.0",
        },
        {
            path: "/components/multiselect",
            caption: "Multiselect",
            description: "Checkbox list to pick several items, shown as chips or a count in the label",
            keywords: ["multiple selection", "dropdown"],
            component: <Multiselect />,
            createVersion: "1.10",
            previousUpdates: ["1.15"],
            updateVersion: "2.0",
        },
        {
            path: "/components/tabs",
            caption: "Tabs",
            description: "Tab strip with default, boxed and radio button styles, position, size, icons",
            keywords: ["tabstrip", "tabbar"],
            component: <Tabs />,
            createVersion: "1.6",
        },
        {
            path: "/components/search",
            caption: "Search",
            description: "Search bar that runs onSearch by button or by typing, icon, size, loading state",
            keywords: ["searchbox", "searchbar"],
            component: <Search />,
            createVersion: "0.1",
            updateVersion: "1.14",
        },
        {
            path: "/components/paginator",
            caption: "Paginator",
            description: "Page navigation with Prev and Next buttons, nearPagesCount and button styles",
            keywords: ["pagination", "pager"],
            component: <Paginator />,
            createVersion: "1.4",
            updateVersion: "1.16",
        },
        {
            path: "/components/breadcrumbs",
            caption: "Breadcrumbs",
            description: "Hierarchy path of BreadCrumb links with icons, separators and custom renderer",
            component: <Breadcrumbs />,
            createVersion: "1.8",
            updateVersion: "1.15",
        },
        {
            path: "/components/file",
            caption: "File",
            description: "File input with accept types, size, color, boxed layout and clear button",
            keywords: ["upload"],
            component: <File />,
            createVersion: "1.11",
            updateVersion: "2.0",
        },
        {
            path: "/components/table",
            caption: "Table",
            description: "Simple table with headings and child rows, sortable columns, zebra, checkboxes",
            keywords: ["grid", "datagrid"],
            component: <Table />,
            createVersion: "1.8",
            previousUpdates: ["1.14"],
            updateVersion: "2.0",
        },
        {
            path: "/components/modalWrapper",
            caption: "Modal Wrapper",
            description: "Modal dialog with title, footer action buttons, Header, Body and Footer slots",
            keywords: ["modalwrapper", "popup", "overlay"],
            component: <ModalWrapper />,
            createVersion: "1.14",
            previousUpdates: ["1.15"],
            updateVersion: "2.0",
        },
        {
            path: "/components/stepper",
            caption: "Stepper",
            description: "Step indicator for wizards with numbers, icons, panel variant, vertical layout",
            component: <Stepper />,
            createVersion: "1.14",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/components/timeline",
            caption: "Timeline",
            description: "Chronological event list with icon or text markers, timestamps and colors",
            keywords: ["history", "activity"],
            component: <Timeline />,
            createVersion: "1.14",
            updateVersion: "1.16",
        },
        {
            path: "/components/progress",
            caption: "Progress",
            description: "Progress bar with value, percentage text, indeterminate state, colors, sizes",
            keywords: ["progressbar"],
            component: <Progress />,
            createVersion: "1.14",
            updateVersion: "1.16",
        },
        {
            path: "/components/splitButton",
            caption: "Split Button",
            description: "Button with a DropdownMenu of extra actions, icon, light, outlined, loading",
            keywords: ["splitbutton"],
            component: <SplitButton />,
            createVersion: "1.14",
            updateVersion: "1.16",
        },
        {
            path: "/components/alert",
            caption: "Alert",
            description: "Inline message banner with color variants and a closable header",
            keywords: ["callout"],
            component: <Alert />,
            createVersion: "1.15",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/components/animations",
            caption: "Animations",
            description: "Global animation classes bbr-pulse, bbr-spin, bbr-shake and a border beam",
            keywords: ["css", "keyframes"],
            component: <Animations />,
            createVersion: "1.15",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/components/avatar",
            caption: "Avatar",
            description: "User picture with image, initials or icon fallback, status dot and shapes",
            keywords: ["profile"],
            component: <Avatar />,
            createVersion: "1.15",
        },
        {
            path: "/components/badge",
            caption: "Badge",
            description: "Counter or dot overlay on the top-right of any element, 99+ when over max",
            keywords: ["indicator", "unread"],
            component: <Badge />,
            createVersion: "1.15",
            updateVersion: "1.16",
        },
        {
            path: "/components/calendar",
            caption: "Calendar",
            description: "Standalone date-picker panel with day, month, year views, locale and min/max",
            keywords: ["datepicker"],
            component: <Calendar />,
            createVersion: "1.15",
            updateVersion: "2.0",
        },
        {
            path: "/components/card",
            caption: "Card",
            description: "Content container with Card.Header, Card.Body, Card.Footer, clickable header",
            component: <Card />,
            createVersion: "1.15",
        },
        {
            path: "/components/carousel",
            caption: "Carousel",
            description: "Slideshow with Fade or Slide effect, auto-play, loop, dots and arrows",
            keywords: ["gallery", "slider", "autoplay", "images"],
            component: <Carousel />,
            createVersion: "1.15",
        },
        {
            path: "/components/chip",
            caption: "Chip",
            description: "Compact tag with the delete button inside, Bulma colors, sizes, rounded shape",
            keywords: ["pill"],
            component: <Chip />,
            createVersion: "1.15",
        },
        {
            path: "/components/confirmDialog",
            caption: "Confirm Dialog",
            description: "Confirmation modal with title, message, confirm and cancel, async loading state",
            keywords: ["confirmdialog"],
            component: <ConfirmDialog />,
            createVersion: "1.15",
            updateVersion: "2.0",
        },
        {
            path: "/components/contextMenu",
            caption: "Context Menu",
            description: "Right-click menu for any element with icons, disabled items and dividers",
            keywords: ["contextmenu"],
            component: <ContextMenu />,
            createVersion: "1.15",
        },
        {
            path: "/components/dateRangePicker",
            caption: "Date Range Picker",
            description: "Calendar-based start and end date selector with hover preview and label bar",
            keywords: ["daterangepicker", "period"],
            component: <DateRangePicker />,
            createVersion: "1.15",
            updateVersion: "2.0",
        },
        {
            path: "/components/emptyState",
            caption: "Empty State",
            description: "Placeholder for empty lists with icon, title, description and action button",
            keywords: ["emptystate", "no data", "no results", "nodata", "noresults"],
            component: <EmptyState />,
            createVersion: "1.15",
            updateVersion: "1.16",
        },
        {
            path: "/components/imageViewer",
            caption: "Image Viewer",
            description: "Fullscreen lightbox for image galleries with captions and keyboard navigation",
            keywords: ["imageviewer", "gallery", "photo"],
            component: <ImageViewer />,
            createVersion: "1.15",
        },
        {
            path: "/components/menu",
            caption: "Menu",
            description: "Vertical navigation menu with labeled sections, icons and active item highlight",
            keywords: ["sidebar"],
            component: <Menu />,
            createVersion: "1.15",
        },
        {
            path: "/components/notification",
            caption: "Notification",
            description: "Notification stack via useNotification hook with auto-close and a visible limit",
            keywords: ["toast", "maxvisible"],
            component: <Notification />,
            createVersion: "1.15",
            updateVersion: "1.16",
        },
        {
            path: "/components/popover",
            caption: "Popover",
            description: "Click-opened floating panel with Popover.Trigger and Content, four positions",
            keywords: ["popup"],
            component: <Popover />,
            createVersion: "1.15",
            updateVersion: "2.0",
        },
        {
            path: "/components/rating",
            caption: "Rating",
            description: "Star rating input with half stars, custom max, clearable and read-only mode",
            component: <Rating />,
            createVersion: "1.15",
            updateVersion: "2.0",
        },
        {
            path: "/components/segmentedControl",
            caption: "Segmented Control",
            description: "Pill-style selector for a set of options, with icons, sizes and full width",
            keywords: ["segmentedcontrol", "tabs", "tab bar", "tabbar"],
            component: <SegmentedControl />,
            createVersion: "1.15",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/components/sidePanel",
            caption: "Side Panel",
            description: "Sliding panel from left or right with a backdrop, sizes, custom width, title bar",
            keywords: ["sidepanel", "drawer", "offcanvas", "off canvas"],
            component: <SidePanel />,
            createVersion: "1.15",
        },
        {
            path: "/components/skeleton",
            caption: "Skeleton",
            description: "Shimmer loading placeholders as Text, Block, Avatar and Button variants",
            component: <Skeleton />,
            createVersion: "1.15",
        },
        {
            path: "/components/spinner",
            caption: "Spinner",
            description: "Loading indicator in Bulma sizes and colors, with a full-container overlay",
            keywords: ["loader"],
            component: <Spinner />,
            createVersion: "1.15",
            updateVersion: "1.16",
        },
        {
            path: "/components/stat",
            caption: "Stat",
            description: "KPI card with a metric value, label, colored icon badge and trend direction",
            keywords: ["dashboard", "stats", "statistics"],
            component: <Stat />,
            createVersion: "1.15",
            updateVersion: "1.16",
        },
        {
            path: "/components/tagGroup",
            caption: "Tag Group",
            description: "Editable tag list with typed input, add and remove, tag limit, confirm keys",
            keywords: ["taggroup", "labels", "confirmkeys", "maxtags"],
            component: <TagGroup />,
            createVersion: "1.15",
            updateVersion: "1.16",
        },
        {
            path: "/components/toast",
            caption: "Toast",
            description: "Closable message banner, inline or fixed in a corner, with auto-close",
            keywords: ["snackbar", "notification"],
            component: <Toast />,
            createVersion: "1.15",
            previousUpdates: ["1.16"],
            updateVersion: "2.0",
        },
        {
            path: "/components/tooltip",
            caption: "Tooltip",
            description: "Hover hint with position, animation, delay, close on leave or outside click",
            component: <Tooltip />,
            createVersion: "1.15",
            updateVersion: "2.0",
        },
        {
            path: "/components/treeView",
            caption: "Tree View",
            description: "Hierarchical tree with collapsible nodes, multi select and checkboxes",
            keywords: ["treeview", "hierarchy", "file tree", "folder", "expandable"],
            component: <TreeView />,
            createVersion: "1.15",
        },
        {
            path: "/components/complexTable",
            caption: "Complex Table",
            description: "Table with search, sort, pagination, row selection, actions, useComplexTable",
            keywords: ["complextable", "datagrid", "data grid", "sorting"],
            component: <ComplexTable />,
            createVersion: "1.15",
            updateVersion: "2.0",
        },
        {
            path: "/components/menuButton",
            caption: "Menu Button",
            description: "Icon-only button that opens a dropdown menu of actions, with dividers",
            keywords: ["menubutton", "kebab", "ellipsis", "dots", "three dots", "more"],
            component: <MenuButton />,
            createVersion: "1.15",
            updateVersion: "1.16",
        },
        {
            path: "/components/center",
            caption: "Center",
            description: "Absolute centering of content in a positioned parent, on one or both axes",
            keywords: ["centre"],
            component: <Center />,
            createVersion: "1.16",
        },
        {
            path: "/components/stack",
            caption: "Stack",
            description: "Vertical column with rem or CSS gaps, alignment and reverse order",
            component: <Stack />,
            createVersion: "1.16",
            updateVersion: "2.0",
        },
        {
            path: "/components/buttonGroup",
            caption: "Button Group",
            description: "Attached buttons with one shared style and size, horizontal or vertical",
            keywords: ["buttongroup", "toolbar"],
            component: <ButtonGroup />,
            createVersion: "1.16",
        },
        {
            path: "/components/toggleButton",
            caption: "Toggle Button",
            description: "Pressable button with an active state and a single or multiple choice group",
            keywords: ["togglebutton", "togglebuttongroup", "togglegroup"],
            component: <ToggleButton />,
            createVersion: "1.16",
            updateVersion: "2.0",
        },
        {
            path: "/components/floatButton",
            caption: "Float Button",
            description: "Floating action button pinned to a screen corner, round or a pill with caption",
            keywords: ["floatbutton", "fab"],
            component: <FloatButton />,
            createVersion: "1.16",
        },
        {
            path: "/components/circularMeter",
            caption: "Circular Meter",
            description: "Circular progress meter with a value template, read-only or draggable",
            keywords: ["circularmeter", "gauge", "radial", "circle", "donut", "progress ring", "progressring"],
            component: <CircularMeter />,
            createVersion: "1.16",
        },
        {
            path: "/components/avatarGroup",
            caption: "Avatar Group",
            description: "Overlapping row of avatars, the rest collapsed into a +N overflow popover",
            keywords: ["avatargroup"],
            component: <AvatarGroup />,
            createVersion: "1.16",
        },
        {
            path: "/components/radioCardGroup",
            caption: "Radio Card Group",
            description: "Card-style single choice in a grid, each card with label, description, icon",
            keywords: ["radiocardgroup"],
            component: <RadioCardGroup />,
            createVersion: "1.16",
        },
        {
            path: "/components/dropdownMenu",
            caption: "Dropdown Menu",
            description: "Popover menu over any trigger: items, headers, separators, icons, disabled",
            keywords: ["dropdownmenu", "popupmenu"],
            component: <DropdownMenu />,
            createVersion: "1.16",
        },
        {
            path: "/components/dndList",
            caption: "Drag & Drop List",
            description: "Reorderable list on native HTML5 drag and drop, with an optional handle",
            keywords: ["dnd", "sortable", "dndlist", "dragdroplist"],
            component: <DndList />,
            createVersion: "1.16",
            updateVersion: "2.0",
        },
        {
            path: "/components/dropzone",
            caption: "Dropzone",
            description: "Drag and drop file area with click to browse, accept types, multiple files",
            keywords: ["upload"],
            component: <Dropzone />,
            createVersion: "1.16",
        },
        {
            path: "/components/tableOfContents",
            caption: "Table of Contents",
            description: "Scrollspy list of anchors: highlights the visible section, scrolls on click",
            keywords: ["toc", "tableofcontents"],
            component: <TableOfContents />,
            createVersion: "1.16",
        },
        {
            path: "/components/actionBar",
            caption: "Action Bar",
            description: "Floating bulk action bar for selected items, pinned to bottom, top or a corner",
            keywords: ["actionbar"],
            component: <ActionBar />,
            createVersion: "1.16",
            updateVersion: "2.0",
        },
    ].sort((x, y) => x.caption.localeCompare(y.caption))
};

export default components;
