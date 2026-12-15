# Components

Full catalog of the components shipped with `@bodynarf/react.components`.
Live demo of every component: https://bodynar.github.io/bodynarf.react-components/

## Inputs

 - **AutoComplete** — text input with a suggestion dropdown (static list or async search with debounce)
 - **Checkbox** — checkbox based on [bulma-checkradio](https://www.npmjs.com/package/bulma-checkradio) *(see installation p.5)*
 - **ColorPicker** — color picking with an optional preview element
 - **DateInput** — masked manual date entry with a calendar popover, configurable format and min/max bounds
 - **DateRangePicker** — calendar-based date range selector with a live hover preview; a range of one day can be picked
 - **MaskInput** *(new in v1.17)* — text input with a mask (tokens `9`, `a`, `A`, `*`, literals, an optional part, or an array of RegExp); controlled (`value`) or uncontrolled
 - **Multiline** — textarea with fixed/autosized height; controlled (`value`) or uncontrolled
 - **Number** — numeric input with step and reset-on-blur
 - **Password** — password input with an optional visibility toggle
 - **RadioCardGroup** *(new in v1.16)* — single selection from card-like options laid out in a grid
 - **RadioGroup** — group of radio buttons, vertical or horizontal; controlled (`value`) or uncontrolled (`defaultValue`)
 - **Slider** — range input with value, min/max labels and a progress track
 - **Switch** — toggle switch (rounded, outlined, thin, RTL variants)
 - **Text** — single line text input; controlled (`value`) or uncontrolled
 - **TimePicker** — time input: masked typing or picker popover (hours / minutes / seconds, 12h AM/PM)

## Buttons and menus

 - **Button** — standard button with styles, sizes, icons and loading state; a loading or static button takes no click and keys, like a disabled one
 - **ButtonGroup** *(new in v1.16)* — attached buttons sharing one style, horizontal or vertical
 - **SplitButton** — primary action plus a dropdown of alternatives
 - **MenuButton** — icon button opening a dropdown of actions
 - **DropdownMenu** *(new in v1.16)* — popover menu (items, separators, headers) over any trigger
 - **ToggleButton** *(new in v1.16)* — pressable button with an active state
 - **ToggleButtonGroup** *(new in v1.16)* — attached toggle buttons with single (radio) or multiple (checkbox) selection; optional deselection in the single mode, keyboard navigation (arrows, `Home` / `End`) and the group `disabled`
 - **FloatButton** *(new in v1.16)* — floating action button pinned to a screen corner
 - **ActionBar** *(new in v1.16)* — floating panel with actions for selected items
 - **Burger** *(new in v1.17)* — «burger ↔ cross» toggle button (the Bulma `navbar-burger`): sizes; the state is set from the parent with `opened`

## Navigation

 - **Breadcrumbs** — navigation chain with separators and optional icons
 - **Paginator** — pagination with page-number windows and configurable prev/next buttons
 - **Tabs** — tabbed content switching (with optional icons); keyboard navigation (arrows, `Home` / `End`)
 - **Stepper** — step indicator, horizontal or vertical; `panel` variant renders attached flag steps
 - **Timeline** — vertical chronological timeline
 - **TableOfContents** *(new in v1.16)* — scrollspy contents list with smooth scrolling
 - **Dropdown** — select-like dropdown based on div elements & css *(requires icon)*

## Overlays and feedback

 - **Modal** (`ModalWrapper`) — modal window with header/body/actions
 - **ConfirmDialog** — confirmation modal with configured buttons
 - **SidePanel** — sliding side panel
 - **FloatingWindow** *(new in v1.17)* — draggable card fixed on the viewport (drag handle, axis lock, viewport constraints, stacking order); compound: `FloatingWindow.Header` / `FloatingWindow.Body` slots, the default header and body without them; `FloatingWindow.Close`
 - **FloatingPanel** *(new in v1.17)* — card with any content fixed near a screen edge, without an overlay: `opened`, `position` (a corner name or offsets in px), `size` as the width, an optional close (×) button
 - **Popover** — floating panel anchored to a trigger, opened by a click or by hovering it (compound: `Popover.Trigger` / `Popover.Content`)
 - **Tooltip** — hint on hover with open / close delays (compound: `Tooltip.Hint` slot)
 - **ContextMenu** — context menu invoked by a trigger
 - **Notification** — toast notifications via `NotificationContainer` + `useNotification`
 - **Toast** — lightweight toast messages

## Layout

 - **Card** — Bulma card wrapper
 - **Center** *(new in v1.16)* — absolute centering of content relative to a positioned parent
 - **Stack** *(new in v1.17)* — flexbox column with a gap: an item is as wide as the stack; `align`, `justify` (works when the stack is taller than its items), `reverse` (the column from the bottom edge), `gap` (a number is rem)
 - **Toolbar** *(new in v1.17)* — flex container for controls of different kinds (compound: `Toolbar.Divider`): a row or a column with a gap between the items and divider lines between the groups; sizes, a `boxed` variant, an optional border
 - **Space** *(new in v1.17)* — empty block of a given height (`h`) and width (`w`): a gap of its own size between the neighbouring elements; a named size (the size of Bulma with that name), a number of pixels or any CSS value
 - **Group** *(new in v1.17)* — flexbox row with a gap: the items are centered and wrap by default; `align`, `justify`, `wrap`, `reverse` (the row from the right edge), `gap` (a number is rem), `grow` with `preventGrowOverflow` (equal shares of the row)
 - **Flexbox** *(new in v1.17)* — generic flexbox container without a gap of its own: `direction` (a row by default), `align` (`stretch`), `justify`, `wrap` (`nowrap`), `gap`, `rowGap`, `columnGap` (a number is rem)
 - **Accordion** — collapsible panel with the `Accordion.Header` slot; keyboard-operable header
 - **Carousel** — sliding carousel of arbitrary content
 - **Menu** — vertical Bulma menu

## Content display

 - **Icon** — Bootstrap Icons glyph *(see installation p.4)*
 - **Tag** — tag with colors, icons (including icon-only), outlined/light variants and a delete button
 - **TagGroup** — group of tags
 - **Chip** — compact tag with an inner delete button
 - **Badge** — small count/label badge
 - **Alert** — inline message block
 - **Progress** — progress bar with percentage and indeterminate state
 - **Spinner** — loading indicator
 - **Skeleton** — loading placeholder
 - **EmptyState** — placeholder for empty lists/results
 - **Stat** — compact statistic tile: value with label, optional trend and icon badge; `box` or no wrapper, sizes, prefix / suffix, value color, loading state, icon as a name or a React node
 - **DataList** *(new in v1.17)* — list of «label — value» pairs (compound: `DataList.Item` / `DataList.Label` / `DataList.Value`); horizontal or vertical, with optional dividers and sizes
 - **List** *(new in v1.17)* — ordered or unordered list (compound: `List` + `List.Item`) with optional icons instead of the markers, sizes and nesting
 - **Rating** — star rating (half stars, clearable, readonly)
 - **SegmentedControl** — segmented single-choice control
 - **CircularMeter** *(new in v1.16)* — SVG circular progress meter, optionally interactive; a read-only ring can be divided into colored sections with tooltips
 - **SemiCircleMeter** *(new in v1.17)* — read-only SVG half-ring (semi-circle progress meter): the arc, sizes and colors of `CircularMeter`, the caption outside the SVG; the fill direction, the range and the `step` (digits of the value in the caption) are configurable
 - **Avatar** — user avatar (image, initials or icon) with a status dot
 - **AvatarGroup** *(new in v1.16)* — overlapping avatar stack with a `+N` overflow popover
 - **ImageViewer** — image with a fullscreen viewer
 - **Calendar** — standalone month calendar with footer buttons; `allowSameDaySelect` lets the selected day be picked again

## Data and files

 - **Table** — table with sortable headers and multi-row selection
 - **ComplexTable** — table with built-in pagination, search and sorting
 - **TreeView** — hierarchical tree with checkboxes and keyboard navigation
 - **DndList** *(new in v1.16)* — reorderable list via native drag-and-drop
 - **Search** — search bar with an optional search button
 - **Multiselect** — dropdown with multiple selection (plain or chips result); controlled (`value`) or uncontrolled
 - **File** — file upload with type filtering and a boxed variant
 - **Dropzone** *(new in v1.16)* — drag-and-drop file area with idle/accept/reject slots
 - **OtpInput** — one-time password input

## CSS utilities

 - `animations.scss` — reusable animation classes (`bbr-pulse`, `bbr-spin`, `bbr-bounce`, …) and **BorderBeam** *(new in v1.16)* — animated rotating border ring (`.bbr-border-beam--*`)

## Hooks

 - **useComponentOutsideClick** — invoke a handler on a click outside of a component
 - **useDebounceHandler** — cooldown event handler
 - **useEventListener** — window/document/element listener with automatic cleanup
 - **useInterval** — repeated callback with a fixed delay
 - **useLocalStorage** — state persisted in localStorage
 - **useMount** / **useUnmount** — mount/unmount lifecycle handlers
 - **usePagination** — pagination config bound to the Paginator component
 - **usePrevious** — previous value of a state or prop
 - **useTimeout** — delayed callback
 - **useUpdateEffect** — useEffect that skips the initial render
