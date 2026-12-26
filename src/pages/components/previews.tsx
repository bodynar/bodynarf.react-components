// The file exports a registry of preview components (the map of the tiles), not one component
/* eslint-disable react-refresh/only-export-components */
import { FC } from "react";
import GroupExample from "./group/example";
import FlexboxExample from "./flexbox/example";
import SpaceExample from "./space/example";
import BurgerExample from "./burger/example";
import ToolbarExample from "./toolbar/example";
import DataListExample from "./dataList/example";
import ListExample from "./list/example";
import SemiCircleMeterExample from "./semiCircleMeter/example";
import FloatingPanelExample from "./floatingPanel/example";
import FloatingWindowExample from "./floatingWindow/example";

import { getClassName } from "@bodynarf/utils";
import {
    ActionBarAction,
    AvatarProps,
    AvatarShape,
    AvatarStatus,
    BreadCrumb,
    ButtonGroupItem,
    ButtonStyle,
    CarouselItem,
    ComplexTableItem,
    DateRange,
    ElementColor,
    ElementPosition,
    ElementSize,
    MenuButtonAction,
    MenuItemConfig,
    MultiselectItem,
    PopoverPosition,
    RadioCardItem,
    SelectableItem,
    SortColumn,
    SplitButtonAction,
    StatTrendDirection,
    StepItem,
    TabItem,
    TableHeading,
    TagGroupProps,
    TagProps,
    TimelineItem,
    TooltipPosition,
    TreeNode,
} from "@bodynarf/react.components";
import Accordion from "@bodynarf/react.components/components/accordion";
import ActionBar from "@bodynarf/react.components/components/actionBar";
import Alert from "@bodynarf/react.components/components/alert";
import Avatar from "@bodynarf/react.components/components/avatar";
import AvatarGroup from "@bodynarf/react.components/components/avatarGroup";
import Badge from "@bodynarf/react.components/components/badge";
import Breadcrumbs from "@bodynarf/react.components/components/breadcrumbs";
import Button from "@bodynarf/react.components/components/button";
import ButtonGroup from "@bodynarf/react.components/components/buttonGroup";
import Calendar from "@bodynarf/react.components/components/calendar";
import Card from "@bodynarf/react.components/components/card";
import Carousel from "@bodynarf/react.components/components/carousel";
import Center from "@bodynarf/react.components/components/center";
import Chip from "@bodynarf/react.components/components/chip";
import CircularMeter from "@bodynarf/react.components/components/circularMeter";
import ComplexTable from "@bodynarf/react.components/components/complexTable";
import ConfirmDialog from "@bodynarf/react.components/components/confirmDialog";
import DateRangePicker from "@bodynarf/react.components/components/dateRangePicker";
import DndList from "@bodynarf/react.components/components/dndList";
import Dropdown from "@bodynarf/react.components/components/dropdown";
import Dropzone from "@bodynarf/react.components/components/dropzone";
import EmptyState from "@bodynarf/react.components/components/emptyState";
import FileUpload from "@bodynarf/react.components/components/file";
import FloatButton from "@bodynarf/react.components/components/floatButton";
import Icon from "@bodynarf/react.components/components/icon";
import Menu from "@bodynarf/react.components/components/menu";
import MenuButton from "@bodynarf/react.components/components/menuButton";
import Multiselect from "@bodynarf/react.components/components/multiselect";
import Paginator from "@bodynarf/react.components/components/paginator";
import Popover from "@bodynarf/react.components/components/popover";
import Progress from "@bodynarf/react.components/components/progress";
import RadioCardGroup from "@bodynarf/react.components/components/radioCardGroup";
import Rating from "@bodynarf/react.components/components/rating";
import Search from "@bodynarf/react.components/components/search";
import SegmentedControl from "@bodynarf/react.components/components/segmentedControl";
import SidePanel from "@bodynarf/react.components/components/sidePanel";
import Skeleton from "@bodynarf/react.components/components/skeleton";
import Spinner from "@bodynarf/react.components/components/spinner";
import SplitButton from "@bodynarf/react.components/components/splitButton";
import Group from "@bodynarf/react.components/components/group";
import Stack from "@bodynarf/react.components/components/stack";
import Stat from "@bodynarf/react.components/components/stat";
import Stepper from "@bodynarf/react.components/components/stepper";
import Table from "@bodynarf/react.components/components/table";
import Tabs from "@bodynarf/react.components/components/tabs";
import Tag from "@bodynarf/react.components/components/tag";
import TagGroup from "@bodynarf/react.components/components/tagGroup";
import Timeline from "@bodynarf/react.components/components/timeline";
import Toast from "@bodynarf/react.components/components/toast";
import ToggleButton from "@bodynarf/react.components/components/toggleButton";
import Tooltip from "@bodynarf/react.components/components/tooltip";
import TreeView from "@bodynarf/react.components/components/treeView";

// The styles of the animations and of the components a scene draws as markup: those components are not rendered here
import "@bodynarf/react.components/animations.scss";
import "@bodynarf/react.components/components/dropdownMenu";
import "@bodynarf/react.components/components/imageViewer";
import "@bodynarf/react.components/components/modal";
import "@bodynarf/react.components/components/notification";

import Scaled from "@app/pages/section/scaled";

import styles from "./previews.module.scss";

const noop = () => undefined;

const accordionAddressCaption = "Shipping address";
const accordionAddress = "12 High Street, London";
const accordionPaymentCaption = "Payment method";

const actionBarContent = "3 selected";
const actionBarActions: Array<ActionBarAction> = [
    { caption: "Download", icon: { name: "download" } },
    { title: "Delete", icon: { name: "trash" }, style: ButtonStyle.Danger },
];

const alertUpdateHeader = "Update available";
const alertUpdateBody = "Version 2.0.0 is ready.";
const alertSavedBody = "Your profile was updated.";

type AnimationCard = { cardClassName: string; icon: string; iconClassName: string; label: string };

const animationCards: ReadonlyArray<AnimationCard> = [
    {
        cardClassName: "bbr-border-beam bbr-border-beam--aurora",
        icon: "star-fill",
        iconClassName: "",
        label: "bbr-border-beam",
    },
    { cardClassName: "", icon: "heart-fill", iconClassName: "bbr-pulse", label: "bbr-pulse" },
    { cardClassName: "", icon: "arrow-clockwise", iconClassName: "bbr-spin", label: "bbr-spin" },
];

const avatars: ReadonlyArray<AvatarProps> = [
    { initials: "AK", color: "#4a90e2", size: ElementSize.Large, status: AvatarStatus.Online },
    { initials: "MJ", color: "#23d160", size: ElementSize.Medium, shape: AvatarShape.RoundedSquare },
    { initials: "SR", color: "var(--bbr-accent-text)", size: ElementSize.Medium, shape: AvatarShape.Square },
];

const team: Array<AvatarProps> = [
    { initials: "AB", color: "#3273dc" },
    { initials: "CD", color: "#23d160" },
    { initials: "EF", color: "#f39c12" },
    { initials: "GH", color: "#8e44ad" },
    { initials: "IJ", color: "#00d1b2" },
    { initials: "KL", color: "#ff3860" },
];

const badgeMessages = "Messages";
const badgeInbox = "Inbox";

const trail: Array<BreadCrumb> = [
    { caption: "Home", href: "#/home", icon: { name: "house" } },
    { caption: "Components", href: "#/components" },
    { caption: "Alert", href: "#/components/alert" },
];

const buttonSave = "Save";
const buttonPreview = "Preview";
const buttonExport = "Export";

const ranges: Array<ButtonGroupItem> = [
    { caption: "Day" },
    { caption: "Week" },
    { caption: "Month" },
];

const alignments: Array<ButtonGroupItem> = [
    { icon: { name: "text-left" } },
    { icon: { name: "text-center" } },
    { icon: { name: "text-right" } },
];

// February 2027 starts on a Monday and has 28 days: the month fits exactly four rows
const calendarValue = new Date(2027, 1, 14);

const cardTitle = "Weekly report";
const cardBody = "Revenue grew 12% while churn stayed flat.";
const cardSave = "Save";
const cardShare = "Share";

const carouselSlides: ReadonlyArray<{ caption: string; icon: string }> = [
    { caption: "Launch day", icon: "rocket-takeoff" },
    { caption: "Roadmap", icon: "map" },
    { caption: "Retro", icon: "chat-square-text" },
];

const centerChip = "Centered";

type ChipData = { content: string; style: ElementColor; removable?: boolean; rounded?: boolean; light?: boolean };

const chipRows: ReadonlyArray<{ id: string; chips: ReadonlyArray<ChipData> }> = [
    {
        id: "stack",
        chips: [
            { content: "react", style: ElementColor.Primary, removable: true },
            { content: "bulma", style: ElementColor.Info, removable: true },
        ],
    },
    {
        id: "design",
        chips: [
            { content: "vite", style: ElementColor.Success, rounded: true },
            { content: "design", style: ElementColor.Warning, light: true },
        ],
    },
];

const meterTemplate = "{value}%";
const meters: ReadonlyArray<{ value: number; label: string; style: ElementColor }> = [
    { value: 72, label: "Storage", style: ElementColor.Primary },
    { value: 38, label: "CPU load", style: ElementColor.Warning },
];

type Invoice = ComplexTableItem & { invoice: string; status: string; amount: string };

const invoiceHeadings: Array<TableHeading> = [
    { caption: "Invoice", name: "invoice", sortable: true },
    { caption: "Status", name: "status", sortable: false },
    { caption: "Amount", name: "amount", sortable: false },
];
const invoices: Array<Invoice> = [
    { id: "inv-1042", invoice: "INV-1042", status: "Paid", amount: "$1,240" },
    { id: "inv-1043", invoice: "INV-1043", status: "Pending", amount: "$380" },
    { id: "inv-1044", invoice: "INV-1044", status: "Paid", amount: "$2,150" },
];
const invoiceSort: SortColumn = { columnName: "invoice", ascending: true };
const noInvoices = "No invoices";

const confirmTitle = "Delete 3 items?";
const confirmMessage = "This cannot be undone.";
const confirmLabel = "Delete";

const contextMenuTarget = "report.pdf";
const contextMenuItems: ReadonlyArray<{ label: string; icon: string }> = [
    { label: "Open", icon: "folder2-open" },
    { label: "Duplicate", icon: "copy" },
];
const contextMenuDanger = { label: "Delete", icon: "trash" };

const dateRange: DateRange = { start: new Date(2027, 1, 8), end: new Date(2027, 1, 12) };

const AccordionPreview: FC = () => (
    <Scaled factor={0.9}>
        <div className={styles.accordion}>
            <Accordion caption={accordionAddressCaption} style={ElementColor.Primary} defaultExpanded>
                {accordionAddress}
            </Accordion>
            <Accordion caption={accordionPaymentCaption} style={ElementColor.Info}>
                {null}
            </Accordion>
        </div>
    </Scaled>
);

const ActionBarPreview: FC = () => (
    <div className={`${styles.scene} ${styles.actionBar__scene}`}>
        <i className={styles.scene__line} />
        <i className={styles.scene__line} />
        <i className={styles.scene__line} />
        <ActionBar
            open
            size={ElementSize.Small}
            content={actionBarContent}
            actions={actionBarActions}
            closable={false}
        />
    </div>
);

const AlertPreview: FC = () => (
    <Scaled factor={0.8}>
        <div className={styles.alert}>
            <Alert header={alertUpdateHeader} style={ElementColor.Warning}>
                {alertUpdateBody}
            </Alert>
            <Alert style={ElementColor.Success}>
                {alertSavedBody}
            </Alert>
        </div>
    </Scaled>
);

const AnimationsPreview: FC = () => (
    <div className={styles.animations}>
        {animationCards.map(({ cardClassName, icon, iconClassName, label }) => (
            <figure
                key={label}
                className={cardClassName ? `${styles.animations__card} ${cardClassName}` : styles.animations__card}
            >
                <i className={`bi bi-${icon}${iconClassName ? ` ${iconClassName}` : ""}`} />
                <figcaption className={styles.animations__label}>
                    {label}
                </figcaption>
            </figure>
        ))}
    </div>
);

const AvatarPreview: FC = () => (
    <div className={styles.avatar}>
        {avatars.map(avatar => (
            <Avatar key={avatar.initials} {...avatar} />
        ))}
    </div>
);

const AvatarGroupPreview: FC = () => (
    <AvatarGroup items={team} maxVisible={4} size={ElementSize.Medium} />
);

const BadgePreview: FC = () => (
    <div className={styles.badge}>
        <Badge value={3}>
            <Button caption={badgeMessages} style={ButtonStyle.Default} />
        </Badge>
        <Badge value={140}>
            <Button caption={badgeInbox} style={ButtonStyle.Primary} />
        </Badge>
        <Badge dot>
            <span className="icon is-medium">
                <Icon name="bell" />
            </span>
        </Badge>
    </div>
);

const BreadcrumbsPreview: FC = () => (
    <Scaled factor={0.9}>
        <Breadcrumbs
            items={trail}
            elementGenerator={item => (
                <span className={styles.breadcrumbs__item}>
                    {item.icon ? <Icon {...item.icon} /> : null}
                    {item.caption}
                </span>
            )}
        />
    </Scaled>
);

const ButtonPreview: FC = () => (
    <Scaled factor={0.9}>
        <div className={styles.button}>
            <Button caption={buttonSave} style={ButtonStyle.Primary} />
            <Button caption={buttonPreview} style={ButtonStyle.Primary} outlined />
            <Button caption={buttonExport} icon={{ name: "upload" }} style={ButtonStyle.Default} />
        </div>
    </Scaled>
);

const ButtonGroupPreview: FC = () => (
    <div className={styles.buttonGroup}>
        <ButtonGroup items={ranges} style={ButtonStyle.Primary} />
        <ButtonGroup items={alignments} style={ButtonStyle.Default} outlined />
    </div>
);

const CarouselSlide: FC<{ caption: string; icon: string }> = ({ caption, icon }) => (
    <div className={styles.carousel__slide}>
        <i className={`bi bi-${icon}`} />
        <span>{caption}</span>
    </div>
);

const carouselItems: Array<CarouselItem> = carouselSlides.map(({ caption, icon }) => ({
    key: caption,
    children: <CarouselSlide caption={caption} icon={icon} />,
}));

const CalendarPreview: FC = () => (
    <Scaled factor={0.8}>
        <Calendar className={styles.calendar} value={calendarValue} style={ElementColor.Primary} />
    </Scaled>
);

const CardPreview: FC = () => (
    <Scaled factor={0.85}>
        <Card className={styles.card}>
            <Card.Header>
                <p className="card-header-title">{cardTitle}</p>
            </Card.Header>
            <Card.Body>
                <p className={styles.card__text}>{cardBody}</p>
            </Card.Body>
            <Card.Footer>
                <div className="card-footer-item">{cardSave}</div>
                <div className="card-footer-item">{cardShare}</div>
            </Card.Footer>
        </Card>
    </Scaled>
);

const CarouselPreview: FC = () => (
    <Carousel className={styles.carousel} items={carouselItems} />
);

const CenterPreview: FC = () => (
    <div className={styles.center}>
        <i className={styles.center__axis} />
        <i className={styles.center__axis} />
        <Center>
            <Chip content={centerChip} style={ElementColor.Primary} lightColor />
        </Center>
    </div>
);

const ChipPreview: FC = () => (
    <div className={styles.chip}>
        {chipRows.map(row => (
            <div key={row.id} className={styles.chip__row}>
                {row.chips.map(chip => (
                    <Chip
                        key={chip.content}
                        content={chip.content}
                        style={chip.style}
                        rounded={chip.rounded}
                        lightColor={chip.light}
                        onRemove={chip.removable ? noop : undefined}
                    />
                ))}
            </div>
        ))}
    </div>
);

const CircularMeterPreview: FC = () => (
    <div className={styles.circularMeter}>
        {meters.map(meter => (
            <CircularMeter
                key={meter.label}
                value={meter.value}
                label={meter.label}
                valueTemplate={meterTemplate}
                style={meter.style}
            />
        ))}
    </div>
);

const ComplexTablePreview: FC = () => (
    <Scaled factor={0.8}>
        <ComplexTable
            className={styles.complexTable}
            headings={invoiceHeadings}
            items={invoices}
            noItemsCaption={noInvoices}
            pagesCount={1}
            currentPage={1}
            currentSortColumn={invoiceSort}
            tableConfig={{ narrow: true, zebra: true, hoverable: true }}
            onPageChange={noop}
            onSearch={noop}
            onSortChange={noop}
        />
    </Scaled>
);

const ConfirmDialogPreview: FC = () => (
    <div className={`${styles.scene} ${styles.confirmDialog__scene}`}>
        <i className={styles.scene__line} />
        <i className={styles.scene__line} />
        <i className={styles.scene__line} />
        <ConfirmDialog
            visible
            title={confirmTitle}
            message={confirmMessage}
            confirmLabel={confirmLabel}
            onConfirm={noop}
            onCancel={noop}
        />
    </div>
);

// One line of the menu, on the classes of the library: the real component renders its menu into body through a portal
const ContextMenuEntry: FC<{ label: string; icon: string; disabled?: boolean }> = ({ label, icon, disabled }) => {
    const className = `bbr-context-menu__item${disabled ? " is-disabled" : ""} ${styles.contextMenu__item}`;

    return (
        <span role="menuitem" className={className}>
            <i className={`bbr-icon bi bi-${icon} bbr-context-menu__icon is-normal`} />
            {label}
        </span>
    );
};

const ContextMenuPreview: FC = () => (
    <div className={styles.scene}>
        <i className={styles.scene__line} />
        <i className={styles.scene__line} />
        <i className={styles.scene__line} />
        <div className={styles.contextMenu__target}>
            <i className="bi bi-file-earmark-text" />
            {contextMenuTarget}
        </div>
        <div role="menu" className={`dropdown-content ${styles.contextMenu__menu}`}>
            {contextMenuItems.map(item => (
                <ContextMenuEntry key={item.label} {...item} />
            ))}
            <hr className="dropdown-divider" />
            <ContextMenuEntry {...contextMenuDanger} disabled />
        </div>
    </div>
);

const DateRangePickerPreview: FC = () => (
    <Scaled factor={0.65}>
        <DateRangePicker className={styles.dateRangePicker} value={dateRange} asPopover={false} />
    </Scaled>
);

type DndTask = { id: string; caption: string; done: boolean };

const dndTasks: DndTask[] = [
    { id: "invoice", caption: "Send the March invoice", done: true },
    { id: "review", caption: "Review pull request", done: false },
    { id: "deploy", caption: "Deploy to staging", done: false },
];

const monthlyOption: SelectableItem = { id: "monthly", value: "monthly", displayValue: "Monthly" };

const repeatOptions: SelectableItem[] = [
    { id: "weekly", value: "weekly", displayValue: "Weekly" },
    monthlyOption,
    { id: "quarterly", value: "quarterly", displayValue: "Quarterly" },
    { id: "yearly", value: "yearly", displayValue: "Yearly" },
];

type MenuEntry = { key: string; label: string; icon: string };

const fileActions: MenuEntry[] = [
    { key: "rename", label: "Rename", icon: "pencil" },
    { key: "duplicate", label: "Duplicate", icon: "copy" },
    { key: "delete", label: "Delete", icon: "trash" },
];

const largeIcons = ["star-fill", "heart-fill", "bell-fill"];
const normalIcons = ["envelope", "calendar3", "search"];

const navigationItems: MenuItemConfig[] = [
    { id: "home", label: "Home", icon: "house" },
    { id: "dashboard", label: "Dashboard", icon: "grid" },
    { id: "projects", label: "Projects", icon: "folder" },
    { id: "settings", label: "Settings", icon: "gear", disabled: true },
];

type FileRow = { key: string; name: string; icon: string };

const fileRows: FileRow[] = [
    { key: "report", name: "Quarterly report.pdf", icon: "file-earmark-pdf" },
    { key: "notes", name: "Team offsite notes", icon: "journal-text" },
    { key: "budget", name: "Budget 2026.xlsx", icon: "file-earmark-excel" },
];

const rowActions: [MenuButtonAction, ...MenuButtonAction[]] = [
    { id: "share", caption: "Share", icon: { name: "share" }, onClick: noop },
    { id: "archive", caption: "Archive", icon: { name: "archive" }, onClick: noop },
    { id: "delete", caption: "Delete", icon: { name: "trash" }, onClick: noop },
];

const stackItems: MultiselectItem[] = [
    { id: "typescript", value: "TypeScript", displayValue: "TypeScript", selected: true },
    { id: "react", value: "React", displayValue: "React", selected: true },
    { id: "css", value: "CSS", displayValue: "CSS", selected: false },
    { id: "node", value: "Node.js", displayValue: "Node.js", selected: false },
];

const progressBars: { key: string; value: number; style?: ElementColor }[] = [
    { key: "upload", value: 72 },
    { key: "build", value: 45, style: ElementColor.Warning },
    { key: "review", value: 96, style: ElementColor.Success },
];

const planItems: RadioCardItem[] = [
    { label: "Starter", value: "starter", description: "Side projects", icon: { name: "box" } },
    { label: "Pro", value: "pro", description: "Growing teams", icon: { name: "rocket-takeoff" } },
];

// Class names of the markup a scene copies from its component
const notificationEntry = `bbr-notification-entry notification ${styles.notification__entry}`;
const modalCard = `modal-card ${styles.modalWrapper__card}`;

const DragAndDropListPreview: FC = () => (
    <div className={styles.dragAndDropList}>
        <DndList items={dndTasks} withHandle onReorder={noop}>
            {item => (
                <span className={styles.dragAndDropList__item}>
                    <Icon
                        name={item.done ? "check-circle-fill" : "circle"}
                        className={item.done ? "has-text-success" : "has-text-grey-light"}
                    />
                    <span className={item.done ? styles["dragAndDropList__caption--done"] : undefined}>
                        {item.caption}
                    </span>
                </span>
            )}
        </DndList>
    </div>
);

const DropdownPreview: FC = () => (
    <Dropdown
        className={styles.dropdown}
        items={repeatOptions}
        value={monthlyOption}
        placeholder="Choose a period"
        label={{ caption: "Repeat", horizontal: false }}
        onSelect={noop}
    />
);

const DropdownMenuEntry: FC<{ entry: MenuEntry }> = ({ entry }) => (
    <a role="menuitem" tabIndex={0} className="bbr-dropdown-menu__item">
        <span className="icon">
            <Icon name={entry.icon} />
        </span>
        <span>{entry.label}</span>
    </a>
);

const DropdownMenuPreview: FC = () => (
    <div className={`${styles.scene} ${styles.dropdownMenu__scene}`}>
        <span className={styles.scene__text} />
        <Popover
            className={styles.dropdownMenu__root}
            visible
            onToggle={noop}
            hideOnOuterClick={false}
            position={PopoverPosition.Bottom}
        >
            <Popover.Trigger>
                <Button
                    style={ButtonStyle.White}
                    size={ElementSize.Small}
                    caption="Actions"
                    icon={{ name: "chevron-down", position: ElementPosition.Right }}
                />
            </Popover.Trigger>
            <Popover.Content className={`bbr-dropdown-menu__container ${styles.dropdownMenu__content}`}>
                <ul role="menu" className={`bbr-dropdown-menu ${styles.dropdownMenu__list}`}>
                    {fileActions.map(entry => (
                        <li key={entry.key}>
                            <DropdownMenuEntry entry={entry} />
                        </li>
                    ))}
                </ul>
            </Popover.Content>
        </Popover>
    </div>
);

const DropzonePreview: FC = () => (
    <Dropzone
        className={styles.dropzone}
        size={ElementSize.Small}
        accept="image/*"
        multiple
        description="Images up to 10 MB"
        onValueChange={noop}
    />
);

const EmptyStatePreview: FC = () => (
    <EmptyState
        className={styles.emptyState}
        title="No results found"
        description="Try another search term"
        icon="search"
        action={{ caption: "Clear search", style: ButtonStyle.Light, size: ElementSize.Small, onClick: noop }}
    />
);

const FilePreview: FC = () => (
    <div className={styles.file__list}>
        <FileUpload name="attachment" placeholder="Choose a file" accept=".pdf,.docx" displayFileName={false} />
        <FileUpload name="upload" placeholder="Upload a document" accept="image/*" boxed />
    </div>
);

const FloatButtonPreview: FC = () => (
    <div className={styles.scene}>
        <span className={styles.scene__text} />
        <FloatButton icon="plus-lg" />
    </div>
);

const IconCell: FC<{ name: string; size: ElementSize }> = ({ name, size }) => (
    <span className={styles.icon__cell}>
        <Icon name={name} size={size} />
    </span>
);

const IconPreview: FC = () => (
    <div className={styles.icon__board}>
        {largeIcons.map(name => (
            <IconCell key={name} name={name} size={ElementSize.Large} />
        ))}
        {normalIcons.map(name => (
            <IconCell key={name} name={name} size={ElementSize.Normal} />
        ))}
    </div>
);

// The picture of the lightbox: a sunset over the water, drawn inline so that nothing is requested
const SunsetPicture: FC = () => (
    <svg className={styles.imageViewer__picture} viewBox="0 0 144 64">
        <defs>
            <linearGradient id="imageViewer-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2b3a67" />
                <stop offset="0.6" stopColor="#c9553d" />
                <stop offset="1" stopColor="#f2a65a" />
            </linearGradient>
        </defs>
        <rect width="144" height="44" fill="url(#imageViewer-sky)" />
        <circle cx="112" cy="27" r="7" fill="#ffe3a3" />
        <path d="M0 44 L30 26 L48 38 L70 30 L92 44 Z" fill="#4a3550" />
        <path d="M56 44 L92 32 L120 42 L144 34 L144 44 Z" fill="#3b2a40" />
        <rect y="44" width="144" height="20" fill="#1f2a44" />
        <rect x="104" y="47" width="16" height="2" rx="1" fill="#f2a65a" opacity="0.75" />
        <rect x="108" y="52" width="8" height="2" rx="1" fill="#ffe3a3" opacity="0.55" />
        <rect x="12" y="49" width="22" height="1" rx="0.5" fill="#f2a65a" opacity="0.35" />
    </svg>
);

// The viewer is fixed to the screen: the scene is the screen, the frame makes the fixed positions count from it
const ImageViewerPreview: FC = () => (
    <div className={styles.scene}>
        <div className={`bbr-image-viewer modal is-active ${styles.imageViewer__root}`}>
            <div className={styles.imageViewer__backdrop} />
            <div className={`bbr-image-viewer__content ${styles.imageViewer__content}`}>
                <button
                    type="button"
                    aria-label="Close"
                    className={`bbr-image-viewer__close modal-close is-large ${styles.imageViewer__close}`}
                />
                <button
                    type="button"
                    aria-label="Previous image"
                    className={`bbr-image-viewer__nav bbr-image-viewer__nav--prev ${styles.imageViewer__nav}`}
                >
                    <Icon name="chevron-left" />
                </button>
                <figure className="bbr-image-viewer__figure">
                    <SunsetPicture />
                    <figcaption className={`bbr-image-viewer__caption ${styles.imageViewer__caption}`}>
                        Harbour at sunset
                    </figcaption>
                </figure>
                <button
                    type="button"
                    aria-label="Next image"
                    className={`bbr-image-viewer__nav bbr-image-viewer__nav--next ${styles.imageViewer__nav}`}
                >
                    <Icon name="chevron-right" />
                </button>
                <div className={`bbr-image-viewer__counter ${styles.imageViewer__counter}`}>1 / 3</div>
            </div>
        </div>
    </div>
);

const MenuPreview: FC = () => (
    <Menu
        className={styles.menu__root}
        sections={[{ label: "Navigation", items: navigationItems }]}
        activeItemId="dashboard"
    />
);

const FileRowItem: FC<{ row: FileRow }> = ({ row }) => (
    <div className={styles.menuButton__row}>
        <Icon name={row.icon} className="has-text-grey" />
        <span className={styles.menuButton__name}>{row.name}</span>
        <MenuButton
            className={styles.menuButton__root}
            style={ButtonStyle.White}
            size={ElementSize.Small}
            icon="three-dots-vertical"
            actions={rowActions}
        />
    </div>
);

const MenuButtonPreview: FC = () => (
    <div className={styles.menuButton__card}>
        {fileRows.map(row => (
            <FileRowItem key={row.key} row={row} />
        ))}
    </div>
);

// The wrapper focuses its card on mount: the scene draws the card of the component over a page
const ModalWrapperPreview: FC = () => (
    <div className={styles.scene}>
        <div className={`bbr-modal modal is-active ${styles.modalWrapper__root}`}>
            <div className={styles.modalWrapper__backdrop} />
            <div className={modalCard}>
                <header className={`modal-card-head ${styles.modalWrapper__header}`}>
                    <p className="modal-card-title">Delete project?</p>
                    <span className="bbr-modal__header-controls">
                        <button type="button" aria-label="Close" className="delete" />
                    </span>
                </header>
                <section className={`modal-card-body ${styles.modalWrapper__body}`}>
                    All 128 issues will be deleted. This cannot be undone.
                </section>
                <footer className={`modal-card-foot ${styles.modalWrapper__footer}`}>
                    <Button style={ButtonStyle.Light} size={ElementSize.Small} caption="Cancel" />
                    <Button style={ButtonStyle.Danger} size={ElementSize.Small} caption="Delete" />
                </footer>
            </div>
        </div>
    </div>
);

const MultiselectPreview: FC = () => (
    <Multiselect
        className={styles.multiselect}
        items={stackItems}
        placeholder="Stack"
        hideOnOuterClick
        resultDisplayConfig={{ position: "label", style: ElementColor.Link, lightColor: true }}
        onChange={noop}
        onClear={noop}
    />
);

// The container is fixed to the screen and its entries close on timers: the scene draws two of them over a page
const NotificationPreview: FC = () => (
    <div className={`${styles.scene} ${styles.notification__scene}`}>
        <span className={styles.scene__text} />
        <div className={`bbr-notification-container bbr-notification-container--right ${styles.notification__stack}`}>
            <div className={`${notificationEntry} is-success`}>
                <button type="button" aria-label="Dismiss" className="delete" />
                <p>
                    <strong>Saved.</strong> Your profile changes are live.
                </p>
            </div>
            <div className={`${notificationEntry} is-warning`}>
                <button type="button" aria-label="Dismiss" className="delete" />
                <p>Your trial ends in 3 days.</p>
            </div>
        </div>
    </div>
);

const PaginatorPreview: FC = () => (
    <Scaled factor={0.85}>
        <Paginator
            className={styles.paginator}
            count={3}
            currentPage={2}
            rounded
            nextButtonsConfig={{
                previousButtonConfig: { caption: "Prev", style: ButtonStyle.Default },
                nextButtonConfig: { caption: "Next", style: ButtonStyle.Default },
                style: "aside",
            }}
            onPageChange={noop}
        />
    </Scaled>
);

const PopoverPreview: FC = () => (
    <div className={`${styles.scene} ${styles.popover__scene}`}>
        <span className={styles.scene__text} />
        <Popover
            className={styles.popover__root}
            visible
            onToggle={noop}
            hideOnOuterClick={false}
            position={PopoverPosition.Top}
        >
            <Popover.Trigger>
                <Button
                    style={ButtonStyle.White}
                    size={ElementSize.Small}
                    caption="Details"
                    icon={{ name: "info-circle", position: ElementPosition.Left }}
                />
            </Popover.Trigger>
            <Popover.Content className={styles.popover__content}>
                <p>
                    <strong>Tip:</strong> drag a column header to group the rows.
                </p>
            </Popover.Content>
        </Popover>
    </div>
);

const ProgressBar: FC<{ value: number; style?: ElementColor }> = ({ value, style }) => (
    <Progress animated={false} value={value} style={style} size={ElementSize.Small} />
);

const ProgressPreview: FC = () => (
    <div className={styles.progress__list}>
        {progressBars.map(bar => (
            <ProgressBar key={bar.key} value={bar.value} style={bar.style} />
        ))}
    </div>
);

const RadioCardGroupPreview: FC = () => (
    <RadioCardGroup
        className={styles.radioCardGroup}
        name="plan"
        items={planItems}
        columns={2}
        value="pro"
        size={ElementSize.Small}
        onChange={noop}
    />
);

const RatingPreview: FC = () => (
    <div className={styles.rating}>
        <Rating value={4} max={5} size={ElementSize.Large} readonly />
        <span className={styles.rating__caption}>4.0 out of 5 · 132 reviews</span>
    </div>
);

const searchValue = "split button";

const periodOptions = [
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
];

// A panel of the viewport width would cover the whole frame: the frame gets a panel of its own scale
const sidePanelWidth = "120px";

const sidePanelLines = ["Status", "Assignee", "Due date"];

const splitButtonActions: [SplitButtonAction, SplitButtonAction, SplitButtonAction] = [
    { id: "duplicate", caption: "Duplicate", onClick: noop },
    { id: "archive", caption: "Archive", onClick: noop },
    { id: "delete", caption: "Delete", onClick: noop },
];

const stackName = "Mira Chen";
const stackRole = "Maintainer";
const stackVersion = "v2.4";
const stackInitials = "MC";

const statValue = "24,806";
const statLabel = "Active users";
const statIcon = "people";
const statTrend = { label: "+12.4%", direction: StatTrendDirection.Up };

const stepperSteps: [StepItem, StepItem, StepItem, StepItem] = [
    { id: "cart", title: "Cart", icon: "cart3" },
    { id: "delivery", title: "Delivery", icon: "truck" },
    { id: "payment", title: "Payment", icon: "credit-card" },
    { id: "review", title: "Review", icon: "check2-circle" },
];

const tableHeadings: [TableHeading, TableHeading, TableHeading] = [
    { caption: "Project", name: "project", sortable: false },
    { caption: "Status", name: "status", sortable: false },
    { caption: "Amount", name: "amount", sortable: true },
];
const tableRows = [
    { name: "Aurora Kit", status: "Paid", amount: "$1,240" },
    { name: "Northwind", status: "Pending", amount: "$860" },
    { name: "Lumen App", status: "Paid", amount: "$2,310" },
    { name: "Orbit CRM", status: "Overdue", amount: "$430" },
];
const tableSort = { columnName: "amount", ascending: false };

const tocTitle = "On this page";
const tocItems: ReadonlyArray<{ label: string; active: boolean; nested: boolean }> = [
    { label: "Installation", active: false, nested: false },
    { label: "Usage", active: true, nested: false },
    { label: "Props", active: false, nested: true },
    { label: "Theming", active: false, nested: false },
];

const tabItems: [TabItem, TabItem, TabItem] = [
    { id: "overview", caption: "Overview" },
    { id: "usage", caption: "Usage" },
    { id: "api", caption: "API" },
];

const tagRows: ReadonlyArray<ReadonlyArray<TagProps>> = [
    [
        { content: "react", style: ElementColor.Primary },
        { content: "typescript", style: ElementColor.Link, light: true },
        { content: "v2.0", style: ElementColor.Success, outlined: true },
    ],
    [
        { content: "beta", style: ElementColor.Warning, light: true },
        { content: "docs", style: ElementColor.Info, light: true, iconLeft: { name: "book" } },
        { content: "ui", style: ElementColor.Danger, rounded: true },
    ],
    [
        { content: "draft", style: ElementColor.Default, light: true, onRemove: noop },
        { content: "deprecated", style: ElementColor.Danger, outlined: true, rounded: true },
    ],
];

const tagGroupLabel = "Labels";
const tagGroupValue = ["react", "bulma"];
const tagGroupConfig: TagGroupProps["tagConfig"] = { light: true, rounded: true };

const timelineItems: [TimelineItem, TimelineItem, TimelineItem, TimelineItem] = [
    { id: "push", title: "Push to main", icon: "git" },
    { id: "build", title: "Build passed", icon: "check2-circle", style: ElementColor.Success },
    { id: "tests", title: "Tests running", icon: "hourglass-split", style: ElementColor.Info },
    { id: "deploy", title: "Deploy to production", icon: "rocket-takeoff", style: ElementColor.Danger },
];

const toastSaved = "Changes saved";
const toastRestored = "Draft restored";

const toggleTitle = "Repository";
const toggleWatch = { caption: "Watch", icon: { name: "eye" } };
const toggleWatching = { caption: "Watching", icon: { name: "eye-fill" } };

const tooltipHint = "Save the draft";
const tooltipCancel = "Cancel";
const tooltipSave = "Save";

const treeNodes: Array<TreeNode> = [
    {
        id: "src",
        label: "src",
        icon: "folder2-open",
        children: [
            { id: "app", label: "app.tsx", icon: "file-earmark-code" },
            { id: "styles", label: "styles.scss", icon: "file-earmark-code" },
        ],
    },
    { id: "package", label: "package.json", icon: "filetype-json" },
];
const treeExpandedIds = new Set(["src"]);
const treeSelectedIds = new Set(["app"]);

const SearchPreview: FC = () => (
    <div className={styles.search__box}>
        <Search
            searchType="byButton"
            caption="Search docs"
            defaultValue={searchValue}
            showIcon
            onSearch={noop}
        />
    </div>
);

const SegmentedControlPreview: FC = () => (
    <SegmentedControl value="week" options={periodOptions} onChange={noop} />
);

const SidePanelPreview: FC = () => (
    <div className={`${styles.scene} ${styles.sidePanel__scene}`}>
        <span className={styles.scene__line} />
        <span className={styles.scene__line} />
        <span className={styles.scene__line} />
        <SidePanel isOpen onClose={noop} position={ElementPosition.Right} customWidth={sidePanelWidth}>
            <SidePanel.Title>Filters</SidePanel.Title>
            <SidePanel.Body>
                {sidePanelLines.map(line => (
                    <p key={line} className={styles.sidePanel__text}>
                        {line}
                    </p>
                ))}
            </SidePanel.Body>
        </SidePanel>
    </div>
);

const SkeletonPreview: FC = () => (
    <div className={styles.skeleton__card}>
        <div className={styles.skeleton__row}>
            <Skeleton.Avatar />
            <div className={styles.skeleton__text}>
                <Skeleton.Text lines={2} lastLineWidth="60%" />
            </div>
        </div>
        <Skeleton.Button />
    </div>
);

const SpinnerPreview: FC = () => (
    <div className={styles.spinner__card}>
        <p className={styles.spinner__title}>Release notes</p>
        <div className={styles.spinner__body}>
            <span className={styles.spinner__line} />
            <span className={styles.spinner__line} />
            <span className={styles.spinner__line} />
            <Spinner overlay size={ElementSize.Medium} />
        </div>
    </div>
);

const SplitButtonPreview: FC = () => (
    <div className={styles.splitButton__column}>
        <SplitButton style={ButtonStyle.Primary} caption="Save" actions={splitButtonActions} onClick={noop} />
        <SplitButton
            style={ButtonStyle.Info}
            caption="Export"
            icon={{ name: "download" }}
            outlined
            actions={splitButtonActions}
            onClick={noop}
        />
    </div>
);

const StackPreview: FC = () => (
    <Stack gap="12px" className={styles.stack__card}>
        <Group gap="10px" align="center">
            <Avatar initials={stackInitials} />
            <Stack gap="2px">
                <span className={styles.stack__name}>{stackName}</span>
                <span className={styles.stack__role}>{stackRole}</span>
            </Stack>
            <Tag content={stackVersion} style={ElementColor.Primary} light />
        </Group>
        <Group gap="8px" justify="flex-end">
            <Button caption="Message" style={ButtonStyle.White} />
            <Button caption="Invite" style={ButtonStyle.Primary} />
        </Group>
    </Stack>
);

const StatPreview: FC = () => (
    <Stat value={statValue} label={statLabel} icon={statIcon} style={ElementColor.Primary} trend={statTrend} />
);

const StepperPreview: FC = () => (
    <div className={styles.stepper__box}>
        <Stepper steps={stepperSteps} currentStep="payment" size={ElementSize.Small} showNumbers={false} />
    </div>
);

const TablePreview: FC = () => (
    <Scaled factor={0.8}>
        <div className={styles.table__box}>
            <Table headings={tableHeadings} zebra narrow fullWidth currentSortColumn={tableSort}>
                {tableRows.map(row => (
                    <tr key={row.name}>
                        <td>{row.name}</td>
                        <td>{row.status}</td>
                        <td className={styles.table__number}>{row.amount}</td>
                    </tr>
                ))}
            </Table>
        </div>
    </Scaled>
);

// The active entry of the real list is set by an observer of the page: in the frame the entries are markup
const TableOfContentsPreview: FC = () => (
    <div className={styles.scene}>
        <span className={styles.tableOfContents__line} />
        <span className={styles.tableOfContents__line} />
        <span className={styles.tableOfContents__line} />
        <span className={styles.tableOfContents__line} />
        <span className={styles.tableOfContents__line} />
        <nav className={getClassName(["bbr-toc", styles.tableOfContents__nav])}>
            <p className="bbr-toc__title">{tocTitle}</p>
            <div className="bbr-toc__list">
                {tocItems.map(item => (
                    <div key={item.label} className="bbr-toc__item">
                        <span
                            className={getClassName([
                                "bbr-toc__link",
                                item.active ? "is-active" : undefined,
                                item.nested ? styles["tableOfContents__link--nested"] : undefined,
                            ])}
                        >
                            {item.label}
                        </span>
                    </div>
                ))}
            </div>
        </nav>
    </div>
);

const TabsPreview: FC = () => (
    <div className={styles.tabs__card}>
        <Tabs items={tabItems} onActiveItemChange={noop} />
        <div className={styles.tabs__panel}>
            <span className={styles.tabs__line} />
            <span className={styles.tabs__line} />
            <span className={styles.tabs__line} />
        </div>
    </div>
);

const TagPreview: FC = () => (
    <div className={styles.tag__card}>
        {tagRows.map(row => (
            <div key={row[0].content} className={styles.tag__row}>
                {row.map(tag => (
                    <Tag key={tag.content} {...tag} />
                ))}
            </div>
        ))}
    </div>
);

const TagGroupPreview: FC = () => (
    <div className={styles.tagGroup__column}>
        <span className={styles.tagGroup__label}>{tagGroupLabel}</span>
        <TagGroup
            value={tagGroupValue}
            onChange={noop}
            tagConfig={tagGroupConfig}
            className={styles.tagGroup__field}
        />
    </div>
);

const TimelinePreview: FC = () => (
    <Timeline items={timelineItems} size={ElementSize.Small} className={styles.timeline__list} />
);

// The real fixed container is pinned to a corner of the viewport: the frame stacks the toasts in its own corner
const ToastPreview: FC = () => (
    <div className={styles.scene}>
        <span className={styles.scene__line} />
        <span className={styles.scene__line} />
        <span className={styles.scene__line} />
        <div className={styles.toast__stack}>
            <Toast style={ElementColor.Success}>{toastSaved}</Toast>
            <Toast style={ElementColor.Info}>{toastRestored}</Toast>
        </div>
    </div>
);

const ToggleButtonPreview: FC = () => (
    <div className={styles.toggleButton__card}>
        <p className={styles.toggleButton__title}>{toggleTitle}</p>
        <div className={styles.toggleButton__row}>
            <ToggleButton {...toggleWatch} outlined />
            <ToggleButton {...toggleWatching} defaultActive />
        </div>
    </div>
);

const TooltipPreview: FC = () => (
    <div className={styles.tooltip__card}>
        <span className={styles.tooltip__line} />
        <span className={styles.tooltip__line} />
        <div className={styles.tooltip__actions}>
            <Button caption={tooltipCancel} style={ButtonStyle.White} />
            <Tooltip visible position={TooltipPosition.Top}>
                <Tooltip.Hint>{tooltipHint}</Tooltip.Hint>
                <Tooltip.Target>
                    <Button caption={tooltipSave} style={ButtonStyle.Primary} />
                </Tooltip.Target>
            </Tooltip>
        </div>
    </div>
);

const TreeViewPreview: FC = () => (
    <div className={styles.treeView__card}>
        <TreeView nodes={treeNodes} expandedIds={treeExpandedIds} selectedIds={treeSelectedIds} />
    </div>
);

const previews: Readonly<Record<string, FC>> = {
    "/components/group": GroupExample,
    "/components/flexbox": FlexboxExample,
    "/components/space": SpaceExample,
    "/components/burger": BurgerExample,
    "/components/toolbar": ToolbarExample,
    "/components/dataList": DataListExample,
    "/components/list": ListExample,
    "/components/semiCircleMeter": SemiCircleMeterExample,
    "/components/floatingPanel": FloatingPanelExample,
    "/components/floatingWindow": FloatingWindowExample,
    "/components/accordion": AccordionPreview,
    "/components/actionBar": ActionBarPreview,
    "/components/alert": AlertPreview,
    "/components/animations": AnimationsPreview,
    "/components/avatar": AvatarPreview,
    "/components/avatarGroup": AvatarGroupPreview,
    "/components/badge": BadgePreview,
    "/components/breadcrumbs": BreadcrumbsPreview,
    "/components/button": ButtonPreview,
    "/components/buttonGroup": ButtonGroupPreview,
    "/components/calendar": CalendarPreview,
    "/components/card": CardPreview,
    "/components/carousel": CarouselPreview,
    "/components/center": CenterPreview,
    "/components/chip": ChipPreview,
    "/components/circularMeter": CircularMeterPreview,
    "/components/complexTable": ComplexTablePreview,
    "/components/confirmDialog": ConfirmDialogPreview,
    "/components/contextMenu": ContextMenuPreview,
    "/components/dateRangePicker": DateRangePickerPreview,
    "/components/dndList": DragAndDropListPreview,
    "/components/dropdown": DropdownPreview,
    "/components/dropdownMenu": DropdownMenuPreview,
    "/components/dropzone": DropzonePreview,
    "/components/emptyState": EmptyStatePreview,
    "/components/file": FilePreview,
    "/components/floatButton": FloatButtonPreview,
    "/components/icon": IconPreview,
    "/components/imageViewer": ImageViewerPreview,
    "/components/menu": MenuPreview,
    "/components/menuButton": MenuButtonPreview,
    "/components/modalWrapper": ModalWrapperPreview,
    "/components/multiselect": MultiselectPreview,
    "/components/notification": NotificationPreview,
    "/components/paginator": PaginatorPreview,
    "/components/popover": PopoverPreview,
    "/components/progress": ProgressPreview,
    "/components/radioCardGroup": RadioCardGroupPreview,
    "/components/rating": RatingPreview,
    "/components/search": SearchPreview,
    "/components/segmentedControl": SegmentedControlPreview,
    "/components/sidePanel": SidePanelPreview,
    "/components/skeleton": SkeletonPreview,
    "/components/spinner": SpinnerPreview,
    "/components/splitButton": SplitButtonPreview,
    "/components/stack": StackPreview,
    "/components/stat": StatPreview,
    "/components/stepper": StepperPreview,
    "/components/table": TablePreview,
    "/components/tableOfContents": TableOfContentsPreview,
    "/components/tabs": TabsPreview,
    "/components/tag": TagPreview,
    "/components/tagGroup": TagGroupPreview,
    "/components/timeline": TimelinePreview,
    "/components/toast": ToastPreview,
    "/components/toggleButton": ToggleButtonPreview,
    "/components/tooltip": TooltipPreview,
    "/components/treeView": TreeViewPreview,
};

export default previews;
