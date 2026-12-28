import type { Config } from "./configs";
export const extra: Record<string, Config> = {
    Group: { initial: { gap: 1, grow: false, reverse: false }, fields: ["gap", "grow", "reverse"] },
    Flexbox: {
        initial: { gap: 1, direction: "row" },
        fields: ["gap", "direction"],
        options: { direction: ["row", "column"] }
    },
    Space: { initial: { h: 20 }, fields: ["h"] },
    Burger: { initial: { opened: false }, fields: ["opened"] },
    Toolbar: { initial: { withBorder: true }, fields: ["withBorder"] },
    DataList: { initial: { reverse: false, withDivider: true }, fields: ["reverse", "withDivider"] },
    List: { initial: { start: 1, reversed: false }, fields: ["start", "reversed"] },
    SemiCircleMeter: { initial: { value: 65 }, fields: ["value"] },
    FloatingPanel: { initial: { children: "Activity" }, fields: ["children"], isolated: true },
    FloatingWindow: { initial: { title: "Details", enabled: true }, fields: ["title", "enabled"], isolated: true },
    Icon: {
        initial: { name: "star" },
        fields: ["name"],
        options: { name: ["star", "heart", "gear", "plus", "check"] }
    },
    Accordion: { initial: { children: "Project details" }, fields: ["children"] },
    Tag: { initial: { content: "Ready", rounded: true, outlined: false }, fields: ["content", "rounded", "outlined"] },
    Multiselect: { initial: { searchable: true, disabled: false }, fields: ["searchable", "disabled"] },
    Tabs: { initial: { fullWidth: false }, fields: ["fullWidth"] },
    Search: {
        initial: { caption: "Search", rounded: false, clearable: true },
        fields: ["caption", "rounded", "clearable"]
    },
    Paginator: { initial: { count: 5, rounded: false }, fields: ["count", "rounded"] },
    Breadcrumbs: {
        initial: { separator: "arrow" },
        fields: ["separator"],
        options: { separator: ["arrow", "dot", "bullet"] }
    },
    File: {
        initial: { placeholder: "Choose file", boxed: false, disabled: false },
        fields: ["placeholder", "boxed", "disabled"]
    },
    Table: { initial: { hasBorder: true, zebra: true, narrow: false }, fields: ["hasBorder", "zebra", "narrow"] },
    Stepper: { initial: { showNumbers: true, vertical: false }, fields: ["showNumbers", "vertical"] },
    Timeline: { initial: { leftAligned: false, hollow: false }, fields: ["leftAligned", "hollow"] },
    SplitButton: { initial: { caption: "Save", rounded: false }, fields: ["caption", "rounded"], isolated: true },
    Alert: { initial: { header: "Reminder", closable: true }, fields: ["header", "closable"] },
    Animations: {
        initial: { animation: "bbr-pulse" },
        fields: ["animation"],
        options: { animation: ["bbr-pulse", "bbr-spin", "bbr-bounce", "bbr-wobble"] }
    },
    Avatar: { initial: { initials: "AR" }, fields: ["initials"] },
    Badge: { initial: { value: 3, dot: false }, fields: ["value", "dot"] },
    Calendar: {
        initial: { locale: "en-US", limits: true, disabled: false },
        fields: ["locale", "limits", "disabled"],
        options: { locale: ["en-US", "fr-FR", "de-DE"] }
    },
    Card: { initial: { collapsible: true, children: "Project notes" }, fields: ["collapsible", "children"] },
    Carousel: { initial: { showDots: true, loop: true }, fields: ["showDots", "loop"] },
    Chip: { initial: { content: "Design", rounded: true }, fields: ["content", "rounded"] },
    ConfirmDialog: {
        initial: { message: "Remove this item?", cancellable: true },
        fields: ["message", "cancellable"],
        isolated: true
    },
    ContextMenu: { initial: { disabled: false }, fields: ["disabled"], isolated: true },
    DateRangePicker: {
        initial: { locale: "en-US", disabled: false },
        fields: ["locale", "disabled"],
        options: { locale: ["en-US", "fr-FR", "de-DE"] },
        isolated: true
    },
    EmptyState: { initial: { title: "No tasks", compact: false }, fields: ["title", "compact"] },
    ImageViewer: { initial: { closeLabel: "Close" }, fields: ["closeLabel"], isolated: true },
    Menu: {
        initial: { activeItemId: "inbox" },
        fields: ["activeItemId"],
        options: { activeItemId: ["inbox", "drafts"] }
    },
    NotificationContainer: { initial: { content: "Changes saved" }, fields: ["content"], isolated: true },
    Popover: { initial: { children: "Quick details" }, fields: ["children"], isolated: true },
    Rating: { initial: { allowHalf: true, readonly: false }, fields: ["allowHalf", "readonly"] },
    SegmentedControl: { initial: { fullWidth: false, disabled: false }, fields: ["fullWidth", "disabled"] },
    Skeleton: { initial: { lines: 3 }, fields: ["lines"] },
    Spinner: { initial: { visible: true }, fields: ["visible"] },
    Stat: { initial: { label: "Users", value: 48, loading: false }, fields: ["label", "value", "loading"] },
    TagGroup: { initial: { addable: true, removable: true }, fields: ["addable", "removable"] },
    Toast: { initial: { children: "Saved", closable: true }, fields: ["children", "closable"] },
    Tooltip: { initial: { children: "Helpful tip" }, fields: ["children"], isolated: true },
    TreeView: {
        initial: { nodes: "Team", multiSelect: false },
        fields: ["nodes", "multiSelect"],
        options: { nodes: ["Team", "Engineering", "Empty"] }
    },
    MenuButton: { initial: { rounded: false, outlined: false }, fields: ["rounded", "outlined"], isolated: true },
    Center: { initial: { axis: "both" }, fields: ["axis"], options: { axis: ["both", "vertical", "horizontal"] } },
    Stack: { initial: { gap: 1, reverse: false }, fields: ["gap", "reverse"] },
    ButtonGroup: { initial: { vertical: false, rounded: false }, fields: ["vertical", "rounded"] },
    ToggleButton: {
        initial: { caption: "Pin", rounded: false, disabled: false },
        fields: ["caption", "rounded", "disabled"]
    },
    FloatButton: { initial: { caption: "Add", disabled: false }, fields: ["caption", "disabled"], isolated: true },
    CircularMeter: { initial: { value: 65, readonly: true }, fields: ["value", "readonly"] },
    AvatarGroup: { initial: { maxVisible: 2 }, fields: ["maxVisible"] },
    RadioCardGroup: { initial: { columns: 2 }, fields: ["columns"] },
    DndList: { initial: { withHandle: true }, fields: ["withHandle"] },
    Dropzone: {
        initial: { text: "Drop a document", multiple: true, disabled: false },
        fields: ["text", "multiple", "disabled"]
    },
    TableOfContents: { initial: { scrollOffset: 16 }, fields: ["scrollOffset"], isolated: true },
    ActionBar: { initial: { content: "2 selected", closable: true }, fields: ["content", "closable"], isolated: true },
    MaskInput: {
        initial: { mask: "99-99", disabled: false },
        fields: ["mask", "disabled"],
        options: { mask: ["99-99", "9999", "99/99"] }
    },
    Checkbox: { initial: { indeterminate: false, disabled: false }, fields: ["indeterminate", "disabled"] },
    Text: {
        initial: { placeholder: "Your name", disabled: false, required: true },
        fields: ["placeholder", "disabled", "required"]
    },
    Multiline: { initial: { rows: 3, fixed: false }, fields: ["rows", "fixed"] },
    NumberInput: { initial: { step: 1, disabled: false }, fields: ["step", "disabled"] },
    Password: { initial: { canShowPassword: true, disabled: false }, fields: ["canShowPassword", "disabled"] },
    Switch: { initial: { thin: false, outlined: false, disabled: false }, fields: ["thin", "outlined", "disabled"] },
    Slider: { initial: { showValue: true, showMinMax: true }, fields: ["showValue", "showMinMax"] },
    RadioGroup: { initial: { horizontal: false, disabled: false }, fields: ["horizontal", "disabled"] },
    TimePicker: { initial: { showSeconds: false, clearable: true }, fields: ["showSeconds", "clearable"] },
    AutoComplete: { initial: { placeholder: "Type A", clearable: true }, fields: ["placeholder", "clearable"] },
    DateInput: {
        initial: { locale: "en-US", disabled: false },
        fields: ["locale", "disabled"],
        options: { locale: ["en-US", "fr-FR", "de-DE"] }
    },
    OtpInput: { initial: { length: 4, numbersOnly: true }, fields: ["length", "numbersOnly"] }
};
