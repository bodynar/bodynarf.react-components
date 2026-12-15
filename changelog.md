# Change log
All changes will be published here in reverse chronological order

## v1.17.0

### Added

- **Multiselect** — controlled mode: pass `value: Array<string>` (selected item identifiers) and the selection is driven by the prop instead of `items[].selected`. Selection changes are reported through `onChange` / `onClear` as before. Without `value` the component stays uncontrolled.
- **Multiselect** — `searchPlaceholder` for the search input inside the dropdown (default `"Search..."`, was the hardcoded `search`). Ignored when `searchable` is `false`.
- **Text / Multiline** — controlled mode: pass `value` and the field text is driven by the prop, edits are reported through `onValueChange`. Without `value` the field stays uncontrolled (`defaultValue`).
- **Accordion** — the header is focusable and toggles the panel with Enter / Space; `aria-expanded` is mirrored on the header.
- **Dropdown** — `style` prop (`ElementColor`): tints the label border, the chevron and the background of the selected item; the text inside the label is not colored. The component root gets the `is-<color>` class; a validation state (`validationState`) and the disabled state take precedence over the tint for the label border.
- **FloatingWindow** — draggable card pinned to the viewport: a `Card` header with the `title` and a `Card` body. Props: `initialPosition` (`{ top, left, right, bottom }` in px), `dragHandleSelector` (default: the header), `excludeDragHandleSelector`, `enabled`, `axis`, `constrainToViewport` (default `true`), `constrainOffset`, `index` (stacking order, the CSS `z-index`; default `111`), `onClose` (renders the Bulma `delete` button in the header, named by `closeLabel` — `"Close"` by default; it is also called by the Escape key while the window is the top overlay, and without the handler the window takes no keys; in a custom `FloatingWindow.Header` the button is rendered by the `FloatingWindow.Close` part). Interactive elements inside the handle never start a drag. With `constrainToViewport` the window is kept inside the viewport on mount and on window resize. `width` is the width of the window: a number is taken in px, a string is any CSS value; `20rem` by default (the `--bbr-floating-window-width` custom property). Like every overlay of the library the window is rendered in a portal at the end of `body` (see «Overlays»), so it is not clipped by the containers around its place in the tree. It carries `role="dialog"` and no `aria-modal`: the page under it stays usable. Compound: `FloatingWindow.Header` / `FloatingWindow.Body` slots replace the default header and body; they are also found when they are nested into other elements. Without the `Header` slot the default header is rendered (the `title` and the close button); content outside the `Body` slot is wrapped into the body. `Header` is a plain `header` element without the `Card` markup — the content and the look are set by the consumer (the Bulma `card-header` class gives it the look of the default one) — and stays the drag handle unless `dragHandleSelector` is passed. `FloatingWindow.Close` is the close button of the window: the Bulma `delete` by default, with the `onClose` and `closeLabel` of the window, rendered only when `onClose` is passed. `title` always names the window for screen readers. All three take the base props (`className`, `title`, `data`).
- **FloatingPanel** — card with any content pinned near a screen edge, without an overlay: the page behind it stays clickable (unlike `FloatingWindow` it has no header and cannot be dragged; unlike `ActionBar` its content is not limited to a row of buttons). It is rendered in a portal at the end of `body`. Props: `opened` (the state is owned by the parent; a closed panel is not unmounted — it slides behind its edge and keeps the state of its content), `position` (a corner name of the `FloatPosition` type — `"top-left"`, `"top-right"`, `"bottom-left"`, `"bottom-right"` — puts the panel `1.5rem` from both edges of the corner, like the `FloatButton`; or an object `{ top, left, bottom, right }` with the distances in px — of two sides of one axis only one is applied, `top` over `bottom`, `left` over `right`, and a side without a value is `1.5rem` from its edge; without the prop the panel is at the bottom right), `size` (`ElementSize` as the width: `small` 200px, `normal` 340px by default, `medium` 400px, `large` 500px; the panel never runs over the viewport), `withCloseButton` (`false` by default; the Bulma `delete` button in the top right corner, the content gets a margin from it), `onClose` (called by the close (×) button, which is rendered only with `withCloseButton`, and by the Escape key while the panel is the top overlay), `closeLabel` (the accessible label of the button, `"Close"` by default; works only with `withCloseButton`) and `zIndex` (the stack order among the open overlays; without it the panel is a step above the overlays opened before it) and the base props `className`, `title`, `data`. A closed panel leaves the Tab order and the accessibility tree. Opening the panel moves the focus to the first element inside that can take it; when it closes, the focus returns to the element that had it.
- **MaskInput** — text input that keeps the entered characters within a mask: the Bulma `.input` with the props of `Text` (label, size, color, validation state, hint, addons, controlled `value` / uncontrolled `defaultValue`). `mask` is a string of tokens and literals — `9` (digit), `a` (letter), `A` (uppercase letter), `*` (digit or letter), `\` escapes the next character, `?` makes the rest of the mask optional — or an array where strings are literals and regular expressions are slots. `tokens` adds or overrides tokens, `transform` converts each typed character before it is checked, `modify` receives the entered characters and may return another mask. `onValueChange` and `value` work with the text as it is displayed, `onRawValueChange` reports the entered characters without the literals. `clearable` adds a clear button (`clearTitle` is its tooltip). The mask engine is exported as `applyMask` / `getMaskCaret` from the utils.
- **DataList** — list of «label — value» pairs: a Bulma `content` definition list with the compound parts `DataList.Item`, `DataList.Label` and `DataList.Value`. Props: `size` (`ElementSize`, the size modifiers of the Bulma `content` class), `orientation` (`horizontal` by default — the label to the left of the value; `vertical` puts the label above it), `withDivider` (a line between the items), `reverse` (the value goes first), `gap` between the items (default `1em`; with dividers it is the distance from an item to the line) and `labelWidth` — the minimal width of the label that keeps the values in one column (default `6rem`). A number is treated as pixels, a string is used as is.
- **List** — ordered or unordered list with optional icons instead of the markers: a plain `ul` / `ol` with the Bulma `content` class and the compound part `List.Item`. Props: `type` (`unordered` by default, `ordered` renders an `ol`), `icon` (an `ElementIcon` that replaces the marker of every item; the markers are removed and the list keeps its list semantics with `role="list"`), `spacing` between the items (default `0.25em`; a number is treated as pixels, a string is used as is), `size` (`ElementSize`, the size modifiers of the Bulma `content` class; the icon follows it), `center` (works with an `icon` only, of the list or of the item: centers the icon against the whole item; by default it sits on the first line, an icon taller than the line makes the item taller), `withPadding` (an extra indent of the items), `listStyleType` (a CSS `list-style-type` value; works without an `icon`, which replaces the markers), `start` and `reversed` (work with `type: "ordered"` only: the numbering of the list). `List.Item` takes the same base props (`className`, `title`, `data`), its own `icon` — it wins over the icon of the list — and `value`, the number of the item (an ordered list). An item with an `icon` shows the icon instead of its number. The list looks like a Bulma `content` list: it keeps its markers (Bulma removes them from every `ul`), nested lists are indented and get the markers of their level.
- **Toolbar** — container for controls of different kinds: a flex row (or a column with `orientation="vertical"`) with a gap between the items and the compound part `Toolbar.Divider` — a line between the groups, vertical in a horizontal toolbar and across a vertical one. The toggle groups inside are the existing `ToggleButtonGroup`, attached inputs — the input addons. Props: `size` (`ElementSize`; scales the toolbar itself — the gap, the text inside and the padding of a framed toolbar; the controls take their own `size`), `variant` (`default` — a bare container; `boxed` — a white surface with rounded corners and the shadow of the Bulma `box`) and `withBorder` (a border around the toolbar; a bordered or boxed toolbar is padded from its frame), `align` (`align-items`: `center` in a horizontal toolbar, `flex-start` in a vertical one by default), `gap` (between the items: a string is any CSS value used as is, a number is the gap in rem; by default it is the gap of the toolbar `size` — `0.375rem` in `small`, `0.5rem` in `normal`, `0.75rem` in `medium`, `1rem` in `large`), `justify` (`justify-content`, `flex-start` by default) and `ariaLabel` (the accessible name of the toolbar; without it the HTML `title` names it). The items are separated by the gap: the margins Bulma keeps under its blocks (under a `ToggleButtonGroup`, a `.field`) and under the buttons of a `.buttons` group are reset inside the toolbar, so the controls of a row stay on one line and the divider is as tall as they are; a loose `.buttons` group (without `has-addons`) keeps the distance between its lines when it wraps. `Toolbar.Divider` takes the same base props (`className`, `title`, `data`); it is decorative and has no role. Bulma helpers passed in `className` keep working (`ml-auto` on an item pushes the rest of the row to the right). The root has `role="toolbar"` with `aria-orientation` and is one stop in the Tab order, as the WAI-ARIA toolbar pattern says: `Tab` lands on the control the focus was on last (on the first enabled one at first) and leaves the toolbar from it; the arrow keys along the main axis, `Home` and `End` move the focus between the enabled controls — past the last one the focus returns to the first. A group with the arrow keys of its own inside the toolbar (a `ToggleButtonGroup`) keeps them. Each pair of the arrows belongs to the control that uses it: a text field and a slider keep `Left` / `Right`, a `select` and a spin button keep `Up` / `Down` — the other pair moves the focus away from such a control. The `tabIndex` of the controls is set by the toolbar.
- **Burger** — «burger ↔ cross» toggle button: the Bulma `navbar-burger` that gets its `is-active` class when it is opened. Props: `opened` (the state is owned by the parent; the lines fold into a cross), `size` (`ElementSize`; scales the button and its lines — the default is the size of the Bulma navbar burger), `onClick` and `title`. Unlike the burger of the Bulma navbar it is shown at any viewport width and stays where it is placed: Bulma hides its own from the desktop breakpoint and pushes it to the end of the navbar brand. Bulma helpers passed in `className` keep working (`ml-auto` pushes the burger to the right edge, the color helpers recolor the lines). The root carries `aria-expanded` with the value of `opened`.
- **SemiCircleMeter** — read-only semi-circle progress meter: the half of the `CircularMeter` ring. The arc is the SVG of the ring with its classes — the same sizes, colors, track, arc with its transition and value text; the caption is HTML outside the SVG. Props: `value`, `min` / `max` (the range the arc is drawn for, `0` / `100` by default; at and beyond them the arc is empty or full, the value in the caption is not cut to the range), `orientation` (`up` by default — an arch with the caption under it; `down` — a bowl with the caption over it), `fillDirection` (the end of the arc the fill starts from, `left-to-right` by default; works only while the value is inside the `(min, max)` range — an empty or a full arc looks the same from both ends), `size`, `style` (the color of the arc), `trackColor`, `strokeWidth` (in viewBox units, `8` by default; the arc keeps inside the SVG up to `10`), `label` (the caption; it also names the meter for screen readers), `step` (the value in the caption keeps as many digits after the decimal point as the step has: with the default integer step it is rounded to an integer), `valueTemplate` (`{value}` is replaced with the value shown in the caption, `"{value}"` by default; the text sits inside the arch — about 70 units wide, six or seven digits — and a longer one runs into the arc) and the base props `className`, `title`, `data`. Bulma helpers passed in `className` keep working (`ml-auto` pushes the meter to the right edge of the row). The root carries `role="progressbar"` with `aria-valuenow` / `aria-valuemin` / `aria-valuemax`. The arc calculation of the ring is moved to `circularMeter/arc.ts` and is shared by both meters — the behavior of `CircularMeter` did not change.
- **Space** — empty block of a given size that pushes the neighbouring elements apart: a plain `div` with the `bbr-space` class. Props: `h` (height) and `w` (width), each an `ElementSize` (the size of Bulma with that name: `small` 0.75rem, `normal` 1rem, `medium` 1.25rem, `large` 1.5rem), a number of pixels or a string with a CSS value used as is. The named sizes are the tokens `--bbr-space-small` / `-normal` / `-medium` / `-large`, declared like the color tokens: each one follows the matching Bulma CSS variable (`--bulma-size-*`, Bulma v1) and falls back to the Bulma 0.9.4 value; a value set on `:root` or on a wrapper element overrides them. An axis without a value has no size of its own: the space takes the height of its flex row, like any other item. `w` takes effect where the width of an element counts — in a flex row, in a grid; in a text flow an empty block breaks the line instead of adding a gap. The space is not squeezed in a tight flex line. Bulma helpers passed in `className` keep working (`is-flex-grow-1` makes a flexible spacer, `has-background-*` tints it).
- **Group** — flexbox container that lays out its children out in a row with a gap between them: a plain `div` with the `bbr-group` class. The items are centered against each other and wrap to a new line when they do not fit. Props: `align` (`align-items`, `center` by default; visible when the items differ in height), `justify` (`justify-content`, `flex-start` by default; has no visible effect with `grow` — the items take all the free space), `reverse` (`false` by default; lays the items out from the end of the row, `flex-direction: row-reverse` — the first child is the rightmost; `justify` counts from that edge too, so its default puts the items on the right), `wrap` (`flex-wrap`, `wrap` by default), `gap` (a string is any CSS value used as is, a number is the gap in rem; `1rem` by default), `grow` (every direct child gets `flex-grow: 1` and the items share the free space of the row) and `preventGrowOverflow` (`true` by default; works only with `grow`: an item takes no more than one share of the row — its `max-width` is the width of the row divided by the number of items). Under `grow` the items are counted on the top level only: children that render nothing (`null`, `undefined`, `true`, `false`) are skipped, a child component that renders an empty or hidden element stays an item and keeps its share. The props are set inline as the `--bbr-group-*` custom properties and the rules of the component are plain, so Bulma helpers keep working: passed in `className` they win over the props (`is-justify-content-center`, `is-flex-wrap-nowrap`), on an item they act as usual (`ml-auto` pushes the rest of the row to the right edge). `HStack` (the row of the previous `Stack`, v1.16) is replaced by `Group` (see «Removed»).
- **Stack** — flexbox container that lays out its children out in a column with a gap between them: a plain `div` with the `bbr-stack` class. Props: `align` (`align-items`, `stretch` by default — an item is as wide as the stack unless it has its own width), `justify` (`justify-content`, `flex-start` by default; takes effect when the stack is taller than its items — the height comes from outside: a `className`, a `style` or a flex parent, a stack that sizes itself to its content leaves no free space), `reverse` (`false` by default; lays the items out from the bottom of the stack, `flex-direction: column-reverse` — the first child is the lowest; `justify` counts from the bottom edge too, so its default puts the items at the bottom) and `gap` (a string is any CSS value used as is, a number is the gap in rem; `1rem` by default, the same as in `Group`). The props are set inline as the `--bbr-stack-*` custom properties and the rules of the component are plain, so Bulma helpers keep working: passed in `className` they win over the props (`is-align-items-center`). It replaces the previous `Stack` of v1.16 (see «Removed»).
- **Flexbox** — generic flexbox container: a plain `div` with the `bbr-flexbox` class. Unlike `Group` and `Stack` it takes the direction as a prop and sets no gap of its own. Props: `direction` (`flex-direction`, `row` by default; `row-reverse` / `column-reverse` start from the end of the axis — the first child is the rightmost or the lowest, `justify` counts from that edge too; in a column `justify` takes effect when the flexbox is taller than its items), `align` (`align-items`, `stretch` by default), `justify` (`justify-content`, `flex-start` by default), `wrap` (`flex-wrap`, `nowrap` by default), `gap` (a string is any CSS value used as is, a number is the gap in rem; `0` by default), `rowGap` and `columnGap` (`row-gap` / `column-gap`; each overrides its own part of `gap`; `rowGap` is visible when the items are in more than one row — a column, or a row with `wrap`, `columnGap` — in a row, and in a column only when the items wrap into several columns). The props are set inline as the `--bbr-flexbox-*` custom properties and the rules of the component are plain, so Bulma helpers keep working: passed in `className` they win over the props (`is-flex-direction-column`, `is-flex-wrap-wrap`, `is-justify-content-center`).
- **Colors** *(CSS)* — component styles use `--bbr-*` color tokens instead of hardcoded colors. Every token follows the matching Bulma v1 CSS variable and falls back to the Bulma value when it is not defined: `--bbr-primary: var(--bulma-primary, #00d1b2)`. Tokens: `--bbr-primary[-light|-dark]`, `--bbr-link[-light|-dark]`, `--bbr-info[-light|-dark]`, `--bbr-success[-light|-dark]`, `--bbr-warning[-light|-dark]`, `--bbr-danger[-light|-dark]`, `--bbr-black`, `--bbr-white`, `--bbr-white-bis`, `--bbr-white-ter`, `--bbr-background`, `--bbr-grey-darker|dark|light|lighter`, `--bbr-text`, `--bbr-text-strong`. To retheme, override them anywhere — on `:root` or on a wrapper element for a scoped theme:
  ```css
  :root {
      --bbr-primary: #6200ee;
      --bbr-link: #6200ee;
  }
  ```
  The defaults are declared with zero specificity, so a consumer's value always wins. With Bulma v1 the tokens pick up the `--bulma-*` variables automatically; with Bulma 0.9.x the fallback values are used.
- **Popover** — hover trigger and panel width. `trigger` is what opens the popover: `click` (the default) or `hover` — the panel opens when the cursor is over the trigger and closes when it leaves both the trigger and the panel; a click on the trigger does nothing, a click outside still closes it (a hover popover is not reachable with the keyboard — like the Mantine `HoverCard`, it is for additional information only). `openDelay` and `closeDelay` are the delays of the `hover` trigger in milliseconds (`0` by default; with a `click` trigger they have no effect). `width` is the width of the panel: a number is the width in pixels, a string is a CSS value used as is; without it the panel is as wide as its content but not narrower than `160px` — with it the panel is exactly that wide, even narrower than `160px`. The width is set as the `--bbr-popover-width` custom property, the minimal width of a panel without the prop is `--bbr-popover-min-width`. `onToggle` is called on hover too: `true` when the cursor or the keyboard focus opens the popover, `false` when both of them leave it. `Popover.Trigger` gives the trigger the attributes of a popup trigger — `aria-expanded`, `aria-controls` and `aria-haspopup` — when it wraps a focusable HTML element (a `button`, an `a` with `href` and so on); `popupRole` tells assistive technology what the panel is: `menu`, `listbox`, `tree`, `grid` or `dialog`. A function as the child of the trigger gets these attributes as its argument — for an input wrapped into layout elements, which the trigger cannot reach by itself.
- **Tooltip** — `closeDelay`: delay in milliseconds before the tooltip closes after the cursor or the keyboard focus leaves the trigger (`80` by default — the value that was hardcoded before). Works with `closeOn: "mouseleave"` only: a click outside and `lifetime` close the tooltip at once. The delay logic of `Tooltip` and `Popover` is the `useDelayedVisibility` hook, exported from the hooks.
- **Spinner** — loading overlay props. `visible` (`true` by default; with `false` the component renders nothing — with and without `overlay`, so the spinner stays mounted and is toggled by the prop instead of a conditional render). `zIndex` is the stack order of the backdrop (`10` by default; works only with `overlay`). `children` is any content rendered in place of the spinning circle (works with and without `overlay`): the elements are laid out in a centered row with a gap between them, `size` sets the font size of the content and `style` / `color` its text color. Without `children` nothing changes.
- **CircularMeter** — sections, the start angle and the transition duration of the ring. `sections` is an array of `{ value, color, title }`: every section takes a share of the `min` – `max` range (in its units, like `value`) and follows the previous one clockwise; the sections that do not fit into the ring are cut. `color` of a section is an `ElementColor` (the color of the meter without it), `title` is shown by the browser while the pointer is over the section. The value and its caption in the center are displayed as usual. `sectionGap` is the gap between the neighboring sections in degrees (half of it on every side of a section, `0` by default). `sections`, `sectionGap` and `startAngle` work in the read-only mode only: an interactive meter keeps its single arc and is always filled from the top. `startAngle` is where the ring is filled from, in degrees clockwise from 12 o'clock (`0` right, `90` bottom, `180` left, `270` top — the default); it works with a single arc too. `transitionDuration` is how long the arc takes to reach a new value in milliseconds (`400` by default — the transition the ring had before; `0` changes it at once); with sections the stroke of a section and its place in the ring both transition, so a section that grows pushes the next ones along. The calculation of the sections is the `getRingSectionArcs` function of `circularMeter/arc.ts`. The JSDoc of `strokeWidth` promised the default `10`; it is `8` and the doc says so now.
- **Stat** — wrapper, sizes, prefix / suffix, value color, loading state and a custom icon. `wrapper` is what the stat is wrapped into: `box` (the Bulma `box`, the default — the look the component had before) or `none` (a bare block without background, shadow and padding). `size` (`ElementSize`, `normal` by default — the size the component had before) scales the value, the label, the trend and the icon badge; the sizes are the custom properties of the root (`--bbr-stat-value-size`, `--bbr-stat-label-size`, `--bbr-stat-trend-size`, `--bbr-stat-icon-size`, `--bbr-stat-icon-font-size`), so a consumer can override them. `prefix` and `suffix` are rendered before and after the value (a currency sign, a unit, an icon): smaller and lighter than the value, in the color of the value. `valueColor` (`ElementColor`) colors the value with its `prefix` and `suffix`; the icon badge is colored by `style` / `color` as before. `loading` shows a `Skeleton` placeholder in place of the value and sets `aria-busy="true"` on the root: the label and the icon stay, `prefix`, `suffix` and the trend are not rendered while the stat is loading. `icon` takes a React node as well as a Bootstrap icon name — the node is rendered inside the same badge. Without the new props the markup and the look of the stat are the same as before.
- **ToggleButtonGroup** — deselection, keyboard navigation and the group `disabled`. `deselectable` (`false` by default; works only in `mode="single"`) lets a repeated click on the selected button clear the selection: `onChange` receives an empty string — the same as an empty array in the `multiple` mode — and in the controlled mode an empty `value` means that no button is selected, so item values must not be empty strings. With the keyboard the group is a single stop in the Tab order: it is entered at the selected button (at the first enabled one, when nothing is selected), the arrow keys move the focus to the neighboring enabled button (`Left` / `Right` in a horizontal group, `Up` / `Down` in a vertical one), `Home` and `End` — to the first and the last enabled one; the buttons disabled by `items[].disabled` are skipped, the focus does not wrap over the edges. In `single` mode the button the focus has moved to gets selected (like with native radio buttons), in `multiple` mode only the focus moves and Space / Enter toggle the focused button. `disabled` disables every button of the group at once and takes the group out of the Tab order; the selection is kept. `ToggleButton` got the `tabIndex` prop for that.
- **RadioGroup** — uncontrolled mode: without `value` the group keeps the selection itself — a click marks the clicked option and reports it through `onValueChange` as before; `defaultValue` sets the option marked initially (nothing is marked without it). With `value` the group stays controlled: the marked option changes only when the prop changes. Before, a group without `value` did not mark anything.
- **Tag** — icon-only tags. The content of the tag is a union of two shapes: a text tag is `content` (the text) with the optional `iconLeft` / `iconRight` beside it, an icon only tag is `icon` alone — a square with the single icon and no text, like the Mantine `ThemeIcon`. `icon` cannot be combined with `content`, `iconLeft` or `iconRight`: such a combination is a type error. An icon only tag has no text, so it is named for screen readers with `title`. `TagGroup.tagConfig` is not changed.
- **Types / utils** — `RequireContent` in `@bbr/types`: the type behind the content requirement of `Button` and `ToggleButton` — intersected with the props of a component, it requires the given content when none of the content props is set. `warnInDevelopment(message)` in `@bbr/utils`: writes a `console.warn` outside `production`; the components use it where they used to throw in render.
- **Calendar** — `allowSameDaySelect` (`false` by default): a click on the already selected day calls `onChange` with that day again. Without the prop such a click is ignored, as before. Works when `value` is set: without a selected day every click already calls `onChange`. `DateRangePicker` turns it on, so a range of one day can be picked (see «Fixed»).
- **Tabs** — keyboard navigation of the tab list (the WAI-ARIA tabs scheme). Only the active tab is a stop in the Tab order; with a tab focused, `Left` / `Right` move to the neighboring tab, `Home` / `End` — to the first and the last one, and the tab the focus has moved to is activated at once and reported through `onActiveItemChange`. The edges do not wrap. The tab list carries `role="tablist"`, every tab — `role="tab"` with `aria-selected`.
- **Accessibility** *(roles and the keyboard)* — an element that works like a button is a real `<button type="button">` or gets `role="button"`, a stop in the Tab order and Enter / Space (the `getClickableElementProps` util). **Breaking:** `Icon` with `onClick` is a `<button type="button">` (was an `<i>` with a click handler): it is reached by `Tab`, activated by Enter / Space and needs an accessible name — `ariaLabel` or `title` (without both the component warns in development). An icon without `onClick` is hidden from assistive technology unless it has `ariaLabel` (then it is `role="img"`). **Breaking:** `Tag` with `onClick` is a `<button>` (was a `<span>`). `Chip` with `onClick`, the header of `Card`, a step of `Stepper`, the zone of `Dropzone` and a clickable row of `ComplexTable` get the role and the keys. The month and year captions of `Calendar` are `<button type="button">` with `aria-haspopup="listbox"` (were `<span>`). A sortable header of `Table` holds a `<button>` and carries `aria-sort`. The backdrop of `Modal`, `ConfirmDialog`, `SidePanel` and `ImageViewer` is a `button` role element closed by Enter / Space — only while a click on it closes the overlay. The widgets follow the WAI-ARIA patterns. **Breaking:** `SegmentedControl` is a `radiogroup` of `radio` buttons with `aria-checked` (was a `group` of buttons with `aria-pressed`): it is one stop in the Tab order and the arrow keys, `Home` and `End` select a segment at once. `Switch` is a `switch` with `aria-checked`. `RadioGroup` and `RadioCardGroup` are a `radiogroup` named by `ariaLabel` or `label`. `DropdownMenu` and `ContextMenu` are a `menu` of `menuitem`s: the arrow keys, `Home` and `End` move between the items, Enter / Space activates one, Escape closes the menu and returns the focus to the trigger, and `ContextMenu` also opens on Shift+F10 and the context menu key. `Dropdown`, `Multiselect`, `AutoComplete` and the `picker` of `TimePicker` are a `listbox` of `option`s with `aria-selected`; the trigger of `Dropdown` and `Multiselect` is a `<button>` with `aria-haspopup="listbox"`, `aria-controls` and `aria-expanded`. `TreeView` is a `tree` of `treeitem`s with one Tab stop among its nodes. `Rating` is a `slider` with `aria-readonly`: it takes the focus only while it can be changed. **Breaking:** `CircularMeter` has `role="slider"` only while it is interactive (`readonly={false}` together with `onChange`); a read-only ring is `role="progressbar"`, like `SemiCircleMeter`. `Modal`, `ConfirmDialog`, `SidePanel` and `ImageViewer` are `dialog`s with `aria-modal="true"`. The current item is marked with `aria-current` in `Breadcrumbs`, `Menu`, `Paginator`, `Stepper`, `TableOfContents`, `Carousel` and the calendar. Content hidden from the user is hidden from the keyboard and from assistive technology as well (`inert`): the collapsed body of `Accordion` and `Card`, a closed `ActionBar`, `SidePanel` and `FloatingPanel`, the slides out of view of `Carousel` and a hidden `Tooltip`. `NotificationContainer` is a polite live region and every toast has `role="status"`.
- **Accessibility** *(names)* — every control without a text of its own is named with a prop. `Modal` — `ariaLabel` (the name of the window). `ImageViewer` — `ariaLabel`, `previousLabel` and `nextLabel`. `Toast` — `closeLabel`. `Tag` / `Chip` — `removeLabel` (the delete button). `Calendar` — `monthPickerLabel` and `yearPickerLabel` (the month and year captions). `Burger` — `ariaLabel`. `OtpInput` — `ariaLabel` and `getCellLabel`. `MenuButton` / `SplitButton` — `toggleLabel` (the toggle button; `title` is used without it, and without both the components warn in development). `Search` — `clearTitle`. `TimePicker` — `periodToggleLabel` (the AM/PM button of the `input` variant, `"Toggle AM/PM"` by default; **Breaking:** its accessible name was `"Toggle AM/PM period"`) and `columnLabels` (the names of the `hours`, `minutes`, `seconds` and `period` columns of the `picker` variant; a column without a name keeps its default). `ActionBar` — `closeLabel` (the × button, `"Close"` by default). `ComplexTable` — `rowActionsLabel` (the name of the group with the actions of a row, `"Row actions"` by default; a custom row component receives it in its props). `ariaLabel` on `Avatar`, `ButtonGroup`, `ContextMenu`, `FloatButton`, `Icon`, `RadioGroup`, `RadioCardGroup`, `SegmentedControl`, `SidePanel` and `Toolbar`, and on an action of a `ComplexTable` row (`ComplexTableAction`, next to its `title`). The close (×) buttons of `Alert`, `Modal`, `FloatingPanel` and `FloatingWindow` are named `"Close"` (was `"close"`). The default texts are English: a component used in another language gets its texts through these props.
- **Overlays** — `Modal`, `ConfirmDialog`, `SidePanel`, `ImageViewer`, `FloatingPanel`, `FloatingWindow`, `ContextMenu`, `Popover` and `Tooltip` are built on one hook, `useOverlay`. **Breaking:** their content is rendered in a portal at the end of `body` (`div.bbr-portal`): it is not clipped by a container with `overflow` around the place of the component in the tree and does not depend on the `transform` of its ancestors — consumer styles must not rely on the panel being a child of the component root. The lists of `Dropdown`, `Multiselect`, `DateInput`, `TimePicker` and `DropdownMenu` are rendered where they are, as before. The open overlays are stacked: a key goes to the top overlay only, so one press of Escape closes the overlay drawn on top — a menu or a dialog opened from it takes the key first. The stack follows `z-index`: an overlay with a lower `zIndex` gets the keys after the ones above it; without `zIndex` an overlay of the library is a step above the overlays opened before it. `Modal`, `ConfirmDialog`, `SidePanel` and `ImageViewer` lock the scroll of the page while they are open — the lock is counted, the scroll returns when the last of them closes — and keep the focus inside: `Tab` cycles through their controls. When an overlay closes, the focus returns to the element that had it before it opened; the content of a closed overlay leaves the Tab order and the accessibility tree. An overlay takes only the keys it needs — `FloatingPanel`, `FloatingWindow` and `Tooltip` take Escape alone, the page under them keeps the rest of the keys — and an overlay without `onKeyDown` takes no keys at all. On the server an overlay renders nothing and appears in the page after the mount.
- **Hooks** — new hooks, exported from `@bodynarf/react.components/hooks`: `useOverlay` (the base of the overlays: the portal, the layer stack, the scroll lock, the focus trap and return), `useAnchoredPosition` (the position of an element next to its anchor: measured, flipped to the other side when there is no room, kept inside the viewport and limited in height; the element is followed on scroll and resize), `useControllableState` (the `value` / `defaultValue` pair of a field with a change report in both modes), `useStableId` (an `id` that stays the same between renders and is the same on the server and the client), `useKeyboardNavigation` (the roving Tab stop of a list: the arrow keys, `Home` and `End`), `useHoverFocus` (the mouse and focus handlers of the elements that keep a hover-opened layer open), `useMergeRefs` (one callback ref for several refs), `useElementRef` (a DOM element ref typed alike for React 18 and React 19) and `useIsomorphicLayoutEffect` (`useLayoutEffect` in the browser, `useEffect` on the server). The focus utilities are exported next to them: `getTabbableElements`, `focusElement`, `getTabNeighbour`, `isTabLeaving` and `moveFocusByTabFrom`.
- **Fields** *(forms)* — every field can be registered in a form. It takes `id` — a generated one stays the same between renders, so the label binding, autofill and hydration work — and `name`, which defaults to `id`. `required`, `onFocus` and the attributes the browser uses for autofill and validation (`autoComplete`, `pattern`, `inputMode`) are passed to the `<input>`. **Breaking:** every field is a `forwardRef` component: `ref` is the `<input>` of `Text`, `Number`, `Password`, `MaskInput`, `DateInput`, `TimePicker`, `AutoComplete`, `Color`, `File` and `Search`, and the first (the selected) `<input>` of `Checkbox`, `Switch`, `Slider`, `RadioGroup`, `RadioCardGroup` and `OtpInput`. A hint and a validation message are linked to the field with `aria-describedby`; a failed validation sets `aria-invalid`. The fields on `useControllableState` (`Text`, `Multiline`, `Number`, `Password`, `Switch`, `Slider`, `AutoComplete`, `Color`, `OtpInput`, `RadioCardGroup`, `Search`) work in both modes: without `value` the field keeps its value itself — `defaultValue` is the initial one — and reports every change through its callback; with `value` it follows the prop. `required` blocks the submit of the form only when the control is a native input: a `Dropdown` without `searchable`, whose control is a button, reports the requirement to assistive technology alone. `RadioGroup` and `RadioCardGroup` take the props of the other fields: `defaultValue`, `id`, `label`, `ariaLabel`, `required`, `hint`, `validationState`, `onFocus` and `onBlur`. `OtpInput`: `value` and `onChange` are optional; `defaultValue`, `name` (a hidden input with the whole value), `id`, `label`, `ariaLabel`, `required`, `hint` and `validationState` are new. `File`: `id`, `required`, `autoFocus`, `onFocus`, `hint`, `validationState` and `label` are new. `Dropzone` takes `id` and is a `forwardRef` to its root `<div>`.
- **Layout** — `LayoutElement` in `@bbr/types`: the common `align`, `gap` and `justify` props of `Stack`, `Group`, `Flexbox` and `Toolbar`. A number in `gap` is rem in all four (`getSizeValue` util; `Space` keeps pixels). The defaults are compared in one table in `COMPONENTS.md`.
- **Types / utils** — `SidePosition` and `EdgeOffsets` in `@bbr/types`: the side of an anchor where a floating element is placed (`PopoverPosition` and `TooltipPosition` are its enum form) and the distances from the edges of the window (the body of `FloatingWindowPosition` and `FloatingPanelPosition`). `getClickableElementProps` gives an element the role, the Tab stop and the keys of a button; `getInertAttributes` hides a hidden element from the keyboard; `getFieldHintId`, `hasValidationMessages` and `getFieldAriaAttributes` link a field with its hint and validation message; `getSizeValue` converts a size prop into a CSS value.
- **Package** — `sass` is a peer dependency: every component imports its own `.scss` file, and the bundler of the application compiles it. The package has an `exports` map: the root, `hooks`, `types`, `utils` and every folder with an `index` module are public entries — `@bodynarf/react.components/components/button` — and an internal module is imported by its path, like `@bodynarf/react.components/components/button/component`. The color tokens are shipped once, in `styles/tokens.scss`, and `animations.scss` is imported by its path. The compiled `.css` files are not published: `build:scss` compiles them only to check that every style file builds, and `.npmignore` keeps them out of the package. The readme describes the requirements (the browsers, Sass), the imports, the styles and the server-side rendering.
- **ESLint** — `eslint-plugin-jsx-a11y` checks `src` and the demo: `click-events-have-key-events` and `no-static-element-interactions` are errors, so a click handler on a non-interactive element without a role and keys does not pass the lint.

### Updated

- **Colors** *(CSS)* — places that used their own shades now use the palette tokens, so they follow the theme: bootstrap blue `#0d6efd` (Dropdown / File icon hover) → `--bbr-link`; the greens `#48c774`, `hsl(141, 53%, 53%)` → `--bbr-success`; the ambers `#ffdd57`, `hsl(44…48, 100%, 55…67%)` → `--bbr-warning`; blues `hsl(217, 71%, 53%)` → `--bbr-link`; greys `gray`, `#888`, `#aaa`, `#bdbdbd`, `#c0c0c0`, `#d4d4d4` → `--bbr-grey`, `--bbr-grey-light`, `--bbr-grey-lighter`; `black` / `#000` shadows, overlays and tints → `--bbr-black` at the same alpha. Under the default Bulma 0.9 theme the shades of these elements shift slightly (a few units per channel).
- **Rating** — the star colors are tokens: `--bbr-rating-star-empty` (default `--bbr-grey-lighter`) and `--bbr-rating-star-full` (default `#f5a623`), set on `.bbr-rating`.
- **ComplexTable** — the loading overlay is the `Spinner` with `overlay` (`visible={loading}`) instead of its own copy: the backdrop is the one of the spinner (`--bbr-white` at 60% instead of 70%), the spinner is the `large` one in the `link` color. It is still kept in the middle of the visible area while a table taller than the screen is scrolled. The classes `bbr-complex-table__loading-overlay` and `bbr-complex-table__spinner` are gone — consumer styles keyed on them can be removed.
- **Button / ToggleButton** — `caption` or `icon` is required: a button without both does not compile when its props are written inline in JSX. The requirement is set on the component signature, and `ButtonProps` / `ToggleButtonProps` keep both props optional, so a props object typed with them is checked at runtime: a button without content renders nothing and warns in development instead of throwing (see «Fixed»).
- **File** — `alignment="right"` cannot be combined with the `boxed` style by the types: `FileUploadProps` is a union — the `boxed` variant has no `right` value in `alignment`, and the `right` variant accepts `boxed={false}` only. The combination renders nothing at runtime (see «Fixed»).
- **Input addons** (`addonLeft` / `addonRight`) — a button addon must have content: `{ type: "button", caption }` with an optional `icon`, or `{ type: "button", icon }` with an optional `caption`. An addon without both does not compile and is not rendered (see «Fixed»).
- **Dropzone** — `accept` with extensions (`.dwg,.log`) no longer rejects a suitable file while it is dragged. The name of a dragged file is not available to the page until the drop, so with extensions in `accept` the zone shows the accept state for any dragged file; the files that do not match are skipped after the drop and in the file dialog, where the names are known (`onValueChange` is not called when none of them matches). With MIME types only (`image/*`) the dragged files are checked by the type as before.
- **ComplexTable** — `debounceTime` works with `searchType: "byTyping"` only (the default type). With `searchType: "byButton"` it is not applied: the search starts at once on every click of the button (see «Fixed»). The JSDoc of the prop says so.
- **Table** — `TableHeading` is a union: a column that can be sorted (`sortable: true`) must have a `name` — the current sort is stored by it; a column without `name` accepts `sortable={false}` only. Before, the type allowed a sortable column without `name`, and the table crashed on it (see «Fixed»).
- **TreeView** — with checkboxes a parent counts as selected when all its descendants are selected, even without its own id in `selectedIds` (see «Fixed»).
- **Dropdown** — the JSDoc of `onSelect` describes when it is called: with the picked item and with `undefined` when the selection is cleared — by the deselect icon of a `deselectable` component or by an emptied search field of a `searchable` one. Typing in the search field keeps the selection (see «Fixed»).
- **Modal / ConfirmDialog / SidePanel / ImageViewer** — are built on `useOverlay` (see «Overlays» in «Added»): **Breaking:** their content is rendered in a portal at the end of `body`. They carry `role="dialog"` with `aria-modal="true"`, lock the scroll of the page, keep the focus inside while they are open and return it to the previous element on close. Before, `Tab` went from the window to the page under it and the focus was lost on close. `Modal` and `ConfirmDialog` are named by their `title` (a `Modal` without one — by `ariaLabel`); `ConfirmDialog` is described by its `message` and takes the focus on its first control. Escape closes the `Modal` through `onCloseClick` (`closeOnEscape`, as before) and calls `onCancel` of a `ConfirmDialog` while `cancellable` is `false`; before, one press of the key closed every overlay that was open at once. The closed `SidePanel` leaves the Tab order. `ImageViewer` switches its images with ArrowLeft / ArrowRight and names its buttons with `closeLabel`, `previousLabel` and `nextLabel`.
- **Popover / Tooltip** — **Breaking:** the panel of `Popover` and the box of `Tooltip` are rendered in a portal with `position: fixed` (were `position: absolute` inside the component root): they are not clipped by a container with `overflow` anymore and follow the trigger when the page is scrolled. `position` accepts the side as a string next to the enum (`"top"`, `"bottom"`, `"left"`, `"right"`). The `Content` of `Popover` and the `Hint` of `Tooltip` are found when they are nested into other elements, and a wrapped one still lands in the panel — before, only a direct child was recognised. `Tooltip` opens when the keyboard focus comes to the target and closes when the focus leaves it; the box is linked to the target with `aria-describedby`. **Breaking:** without `visible` the tooltip is never shown with `closeOn: "manual"` — nothing opens it by itself. With `closeOn: "outsideClick"` the target becomes a stop in the Tab order with the `button` role when nothing inside it can take the focus; Enter and Space on it toggle the tooltip. In `Popover`, Escape and `Tab` leaving the panel close it and the focus moves on from the trigger; a popover opened from the keyboard takes the focus on its first control. When the trigger wrapper is the control by itself (nothing inside it takes the focus), Enter and Space open the popover.
- **Alert** — the close (×) button of the header is rendered only when `onClose` is passed. Before, it was rendered whenever `closable` was `true` and did nothing without a handler.
- **Hooks** — `useComponentOutsideClick` listens to `pointerdown` in the capture phase: a handler on the way that calls `stopPropagation()` no longer keeps an overlay open (Tag, Chip, TreeView and the row actions of `ComplexTable` stop the click like that); a click made with the keyboard is caught with `click`. `useDelayedVisibility` returns a new `cancel` next to `show`, `hide` and `scheduleHide`. `useMount` ignores what the callback returns: a callback that returns a function no longer has it called as a cleanup on unmount (`useMountWithUnsubscribe` is for that). `useFocus` returns a ref of the `ElementRef` type, the same in the types of React 18 and React 19.
- **Tag / Chip** — `lightColor` is marked `@deprecated` in the types, like `color` is: it will be removed in v1.18, use `light`.
- **ToggleButton** — gets `light`, `isLoading` and `static`, the props `Button` has.
- **Types / utils** — **Breaking:** `createLabelRouter` returns a `ForwardRefExoticComponent` (was `FC<T>`), like the fields it builds. `getElementColorClassName` returns `""` for an unset color (was `is-undefined`). The JSDoc of a prop states the configuration in which it works and the first sentence of a callback says what it receives; a prop without a visible effect in the current configuration says so (for example `animated` and `showArrows` of `Stepper` do not act with `variant="panel"`, `labelWidth` of `DataList` works in the horizontal orientation only).
- **CSS** — the one-time animation classes of `animations.scss` end with `transform: none`, so an animated element does not become the containing block for the `position: fixed` layers inside it.

### Removed

- **Stack** (v1.16), `HStack`, `VStack` — the previous flexbox container with `direction` row / column. The name `Stack` now belongs to the new column container, `Group` replaces the row. To migrate: a `Stack direction="column"` / `VStack` becomes the new `Stack` — the props `direction` and `wrap` are gone and a number in `gap` is rem now (`gap={8}` is `gap={0.5}`); a `Stack direction="row"` / `HStack` becomes `Group` — it wraps by default and centers the items, `wrap="nowrap"` and `align="flex-start"` give the look of the old row. The class of the root stays `bbr-stack` and is the class of the new `Stack`; the modifiers `bbr-stack--row` / `bbr-stack--column` are gone.
- **Checkbox / RadioGroup** *(CSS)* — the styles of the `bulma-checkradio` package are not needed anymore: the box, the checkmark and the radio circle are drawn by the styles of the components with the color tokens. **Breaking:** the `is-checkradio` class is gone from the fields — consumer styles keyed on it must be re-keyed (`Checkbox` keeps `m-check-radio`, an option of `RadioGroup` is `.bbr-radio-item`). The package is removed from the demo; an application that installed it for these fields can remove it with its stylesheet.
- **`src/styles/_variables.scss`** — **Breaking:** the file is not shipped anymore; the tokens live in `styles/tokens.scss` (the same block and the color of the focus ring). A stylesheet that imported it — `@use "@bodynarf/react.components/styles/variables"` — imports `styles/tokens` instead. The component styles do not `@use` it anymore: its block used to be embedded in the compiled CSS of every component (59 files of 82); now `tokens.scss` is imported by the module of every component, and the bundler of the application loads it once.

### Fixed

- **RadioGroup / Slider / Stepper / Timeline** *(CSS)* — focus rings and soft backgrounds were emitted as `rgba(var(--bulma-…), 0.25)`, which is invalid CSS and was never rendered. They are now `color-mix()` and render as intended (they follow the color modifier of the control). RadioGroup and Checkbox draw their own focus ring now: the input itself is invisible, so the ring is drawn around its label (see «Removed» about `bulma-checkradio`).
- **Colors** *(CSS)* — translucent colors are written with `color-mix(in srgb, … N%, transparent)` instead of `rgba()`. It renders identically and needs a browser that supports `color-mix()` (Chrome 111, Firefox 113, Safari 16.2); with the `:has()` selectors used by a few components the library needs Firefox 121 — the same baseline as in the readme. Older browsers skip only those rings / shadows / overlays.

- **Multiselect** — selected items in the dropdown no longer carry the `is-active` class, so they are not painted like the active item of a single `Dropdown`; selection is shown by the checkbox. Consumer styles keyed on `.bbr-multiselect .dropdown-item.is-active` can be removed.
- **ComplexTable** — the toolbar search state is initialized from `searchConfig.searchProps.defaultValue`. With `debounceTime`, clearing a restored value down to an empty string now calls `onSearch("")` instead of being ignored.
- **AutoComplete** — the suggestion list does not open again by itself after a selection or Escape when the parent re-renders with new `items` or a new `onSearch`. An `onSearch` handler created inline in the parent body no longer loops: one request per entered text after the debounce, as with a stable handler. A response is applied only when it belongs to the latest request and its text is still in the field — the responses that come out of order, in the debounce window of the next keystroke, or after the field was left, cleared, or the list was closed with Escape are dropped. After a click on the clear (×) button the next real blur closes the list as usual. An item whose label equals the text of the field is selected normally: `onSelect` is called and the clear button appears.
- **DateInput** — a date without leading zeros can be typed: `5.4.2024` and `1.3.2024` give `05.04.2024` and `01.03.2024` — the zero is added when the first digit of a day or a month is above `3` / `1`, or when the separator follows a one-digit day or month. A digit typed over the selected day changes the day only (it used to erase the month too). Typed or pasted text with characters other than digits and the format separator (`2024-03-15`, `15/03/2024`) is ignored instead of making another date out of its digits. A date that the field does not accept — a non-existent one, an incomplete year, a date outside `minDate` / `maxDate` — stays in the field while it has the focus and is replaced with the last accepted value on blur, so the field and the form value no longer diverge. The bounds are inclusive by the day, as in the calendar: when `minDate` / `maxDate` have a time, the whole day can be typed. A `defaultValue` created inline in JSX (`new Date(…)`) no longer resets the typed date on a parent re-render: the prop is compared by time and sets the field only when that time changes.
- **Text / Multiline** — the variant with a label follows the controlled `value` prop, like the variant without a label. Before, the field with a label ignored `value` and stayed empty.
- **ColorPicker** — `onValueChange` is called only when the color is changed in the picker. It is not called on the mount (it used to overwrite the form value with the default color) and no longer loops with a handler created inline in the parent body. The `preview` variant shows the `hint` and marks the field by `validationState`, as the variant without the preview does. The `data` attributes are set as `data-*` attributes on the field in both variants: in the variant without the preview they were spread as they were (`data={{ testId: "x" }}` gave `testid="x"`, now it gives `data-testid="x"`).
- **RadioGroup** — works without `value`: a click marks the clicked option (see «Added»).
- **useLocalStorage / useSessionStorage** — a corrupted record (and the `"undefined"` string stored by the previous versions) gives the initial value instead of throwing `SyntaxError` during the render; `setValue(undefined)` removes the record instead of storing that string.
- **Button / ToggleButton / MenuButton / Tabs / File / input addons** — do not throw in render on props that the types allow. A `Button` or `ToggleButton` without `caption` and `icon`, a `MenuButton` without an icon (it rendered nothing silently before) and a `File` with the `boxed` style and the `right` alignment render nothing and warn in development; a button addon without content is not rendered; `Tabs` with an empty `items` renders an empty container — the first item that arrives later becomes active and is reported through `onActiveItemChange`.
- **TreeView** — the keyboard works from the first Tab into the tree: when the container receives the focus, the selected node (the first enabled one when nothing is selected) becomes the focused one, so the arrow keys, Space and Enter act at once; before, they did nothing until a node was clicked. The focused row is linked to the container with `aria-activedescendant`. A key pressed while the focused node is hidden by a collapse moves the focus to the first row, and the keys go on from there; before, they did nothing until a visible node was clicked. With checkboxes a parent whose children are all selected is unselected by a click instead of being selected again — by Space, a Shift-click on a range and in the single selection too: `onSelect` used to receive `true` for it and its children while the branch stayed selected.
- **ComplexTable / useComplexTable** — the page is corrected when the pages become fewer: the last existing page is loaded when the current one is out of range — both when a new `totalCount` prop says so and when the total returned by `loadPage` does (the consumer refreshes the current page after deleting records). Before, the page number stayed as it was: the paginator was hidden or showed a page that no longer existed. With `searchType="byButton"` the search starts at once on every click of the button, whatever `debounceTime` is; before, it waited for the delay and a repeated click with the same text did not search at all.
- **Table** — a sortable column without `name` no longer crashes the table («Cannot read properties of undefined (reading 'ascending')») while no sort is set: the sort icon is rendered for a column with a `name` only.
- **DndList** — a cancelled drag keeps the order: the items are reordered in the `drop` handler of the target item and `dragend` only resets the state. Before, `onReorder` was called from `dragend`, so releasing the button outside the list or pressing Esc moved the dragged item after the one it was dragged over last. The target is the item the drop lands on: a drop on the dragged item itself does not reorder (it used to move the item after the one hovered before), and no item is highlighted while the pointer is over the dragged one.
- **DateRangePicker** — a range of one day can be picked: the second click on the day of the start completes the range with the equal start and end. Before, the Calendar ignored that click and the picker stayed in the selecting mode until another day was clicked. A click on the first day of a picked range starts a new range too — that day used to be ignored.
- **Dropdown** — typing in the search field of a `searchable` component keeps the selected value: `onSelect(undefined)` is called only when the field is emptied. Before, every typed character cleared the selection, so the form value was lost before another item was picked. The field shows the caption of the selected item again when the list closes without a choice (the arrow, a click outside, the already selected item); before, the typed text stayed in it. A click on the icon of an item selects it like a click on its caption. A form that relied on the first typed character to reset its value must clear it itself.
- **Multiselect** — the checkbox of an item is not replaced when the selection changes: it takes the state through `checked` instead of `defaultValue` with the state in its `key`. The focus stays on the checkbox toggled with the keyboard; before, it went to `body`.
- **File** — the clear (×) button is not rendered in a `disabled` component. Before, only the `<input>` was disabled and the button stayed clickable: it cleared the selected file.
- **Accordion** — `onToggle` is called only when the user toggles the panel: by a click on the header or Enter / Space on it. It is not called on the mount and not on a re-render of the parent with a new inline handler. Before, it was called from an effect: once on the mount, again on every such re-render, and a handler that set the state of the parent looped the component. A control inside the header — a button, a link, an input — keeps its own click and keys: they no longer toggle the panel.
- **Button** — `isLoading` and `static` block the button the way `disabled` does: the `<button>` is rendered `disabled`, so Enter and Space on it do nothing and Tab skips it. Before, only the mouse click was blocked (by the Bulma `pointer-events: none`). The look does not change: a loading button keeps its colors and reports `aria-busy="true"`, a static one stays plain; together with `disabled` the button looks disabled.
- **Carousel** — the arrows can be clicked faster than the slide moves: with `effect="slide"` and `loop` the track never leaves the slides: a track that has reached the clone slide continues from the real slide that shows the same view, so no click is lost. Before, the return to the real slide waited for the end of the transition, and a click that came before it took the track beyond the slides — the carousel stayed empty.
- **Group** — `preventGrowOverflow` works without `gap` too: with `grow` the share of an item is calculated with the default gap (`1rem`). Before, without the prop the `calc()` was invalid, the `max-width` of an item stayed `none` and a wide item was not squeezed to its share.
- **DropdownMenu / SplitButton / MenuButton** — a menu that is open closes when the component is locked (`disabled`; `disabled` or `isLoading` of a `SplitButton`) and stays closed after the lock is lifted. `onToggle` of `DropdownMenu` reports this close with `false`. Before, the menu was only hidden and opened by itself after the lock was lifted.
- **Modal** — the layout with the sub-components is turned on by any of `Modal.Header`, `Modal.Body` and `Modal.Footer`. Before, only by `Modal.Body`: with the header and the footer alone the header was doubled and the footer was not rendered. The children placed outside the sub-components are shown in the body — inside `Modal.Body` when there is one, otherwise in a body of their own. `onEnterPress` is called by Enter pressed outside fields and buttons; before, by every Enter, so a new line in a text area or Enter on a button of the window called the handler as well.
- **Progress** — a range without room (`max` not greater than `min`) shows the full bar when the value has reached `max` and the empty one otherwise. Before, such a range showed `NaN%` and an empty bar whatever the value.
- **ImageViewer** — `initialIndex` outside the list and a list that becomes shorter while the viewer is open no longer leave the viewer empty with `NaN` in the counter: the nearest image is shown — the first or the last one — and the arrows walk over the images that exist. `closeLabel` is `"Close"` by default (was `"close"`).
- **CircularMeter / SemiCircleMeter** — the value in the caption keeps as many digits after the decimal point as `step` has. Before, it was rounded to an integer, so `72.5` was shown as `73`. `SemiCircleMeter` gets the `step` prop for it (`1` by default — the value is rounded to an integer, as before). `aria-valuenow` of both meters is limited to the `min` – `max` range.
- **CircularMeter** — a section with the color `Primary` is painted with the primary color. Before, only the other colors had a style of their own, and a `Primary` section was painted with the color of the meter.
- **Avatar** — the image is loaded again after a failed load when `src` changes. Before, the fallback stayed until the component was unmounted.
- **Server-side rendering** — `AutoComplete`, `ConfirmDialog`, `FloatingPanel`, `ImageViewer`, `Modal`, `FloatingWindow` and `SidePanel` no longer throw `document is not defined` / `window is not defined` on the server: an overlay renders nothing there and appears in the page after the mount. The hooks `useEventListener`, `useSessionStorage` and `useWindowSize` are safe on the server too, and `useLayoutEffect` in the components is replaced with `useIsomorphicLayoutEffect`, so React 18 does not warn about it there. A generated `id` is the same on the server and on the client, so hydration does not report a mismatch.
- **Fields** — `name` and `id` do not change on every render: they were made with `generateGuid()` in a default value of a prop, so the label binding, autofill and the form submit by field names broke after the first re-render.
- **Checkbox / Slider / Switch** — `autoFocus` is passed to the `<input>`: it stayed in the type because of a typo (`Omit<…, "autofocus">`) and never worked.
- **StrictMode** — `useUnmount` calls the cleanup once, after a real unmount: under `StrictMode` it ran on the mount and on every update. `useUpdateEffect` skips the mount there too, so the extra calls it caused in `Tabs` and in the search of `ComplexTable` are gone, and `usePagination` does not reset the page on the mount.
- **React 19** — the sources and the published declarations compile with `@types/react` 19: the global `JSX` namespace, `RefObject<T | null>`, the types of the modal slots and `useRef` without an argument are handled. On React 19 the components behave as on 18.1.

## v1.16.2

### Updated

- **FloatButton** — fixed: the button could lose `position: fixed` when Bulma's shared control rule (`.button { position: relative }`) appeared later in the consumer's CSS bundle — equal `(0,1,0)` specificity made the outcome cascade-order dependent. The package now outranks it with a `.bbr-float-button.button` compound selector.

## v1.16.1

### Updated

- **BorderBeam** *(CSS)* — fixed: the beam ring could be invisible when the element was placed on an opaque ancestor background. `.bbr-border-beam` now creates its own stacking context (`isolation: isolate`), so the `z-index: -1` ring no longer depends on ancestor transparency.

## v1.16.0

### Removed

- **Date primitive** — **Breaking:** the deprecated native `<input type="date">` wrapper (promised in v1.15.0). Use `DateInput`.
- **Button** — **Breaking:** the deprecated `type` prop and the `ButtonType` union (deprecated since v1.14). Use `style` with the `ButtonStyle` enum.
- **Breadcrumbs** — **Breaking:** the deprecated `BreadCrumb` fields `active`, `title`, `path`. Use `caption` / `href`.
- **Paginator** — **Breaking:** the `showNextButtons` prop and the deprecated `resources` caption/title fields. Use `nextButtonsConfig` (`"inline"` or `"aside"` placement); `resources.openConcretePageTitleTemplate` stays.

### Added

- **Dropzone** — drag-and-drop file area with idle / accept / reject slots and click-to-browse; reports files via `onValueChange(File[])`.
- **DndList** — reorderable list via native HTML5 drag-and-drop; items through a render prop, reordered array via `onReorder`, optional drag handle.
- **TableOfContents** — scrollspy contents list (`IntersectionObserver`) with smooth scrolling and nesting indents.
- **ButtonGroup** — attached buttons sharing a single style, horizontal or vertical.
- **FloatButton** — floating action button pinned to a screen corner, icon with optional caption.
- **BorderBeam** *(CSS)* — animated rotating border ring (`.bbr-border-beam--*`): 6 color variants and 4 gradient presets; respects `prefers-reduced-motion`.
- **CircularMeter** — SVG circular progress meter with a value template; optionally interactive (drag / arrow keys).
- **AvatarGroup** — overlapping avatar stack with a `+N` overflow popover and a uniform group size.
- **DropdownMenu** — popover menu over any trigger: items, separators, headers, icons, disabled entries, keyboard-activatable; configurable position and `hideOnOuterClick`.
- **RadioCardGroup** — card-style single selection in a grid; card `value` falls back to its `label`.
- **ToggleButton / ToggleButtonGroup** — pressable buttons with an active state; the group supports radio (`single`) or checkbox (`multiple`) selection.
- **Center** — absolute centering relative to the nearest positioned parent (`both` / `horizontal` / `vertical`).
- **Stack** (`HStack` / `VStack`) — flexbox container with `gap`, `align`, `justify`, `wrap`.
- **ActionBar** — floating panel with actions for selected items; positions from FloatButton corners plus centered `bottom` / `top`.

### Updated

- **Accordion** — added the `Accordion.Header` slot for custom header content; `caption` is optional and soft-deprecated.
- **Input primitives** — `addonLeft` / `addonRight` addons (text / icon / button) on Text, Password, Multiline, Number, AutoComplete, DateInput and TimePicker.
- **Stepper** — new `variant: "panel"` renders full-width attached flag steps.
- **TimePicker** — reworked into a single masked input (auto separators, per-character validation, 12h AM/PM toggle, clearable, arrow-key segment stepping, `min` / `max`); `variant: "picker"` opens a time-columns popover instead.
- **Tag** — added `iconLeft` / `iconRight`, `outlined` and `light`; `lightColor` is soft-deprecated.
- **MenuButton / SplitButton** — dropdowns are now rendered through DropdownMenu (unified look, keyboard support); Popover gained `hideOnOuterClick`.
- **Colors unification** — components exposing `color?: ElementColor` now accept `style` as well (`StylableElement`): Alert, Badge, CircularMeter, EmptyState, Notification, OtpInput, Progress, SegmentedControl, Spinner, Stat, Stepper, TagGroup, Timeline, Toast. `color` is deprecated (removal in v1.18); `style` takes precedence.
- **Types** — reusable capability types in `@bbr/types` (`ElementWithIcon`, `SizableElement`, `StylableElement`, `ButtonStylableElement`, `OutlinedElement`, `RoundedElement`, `DisableableElement`), applied across component props. `ButtonStyle` moved into `@bbr/types` (old import path re-exported). No API changes.
- **Package** — declared `sideEffects: ["**/*.scss", "**/*.css"]`: barrel imports are tree-shakeable now. Styles of non-imported components are no longer shipped.

## v1.15.1

- **MenuButton** *(new)* — Icon button that opens a dropdown list of actions. Supports all `Button` style props (`style`, `size`, `light`, `outlined`, `rounded`). Actions list is validated at compile-time to contain at least 1 item. Supports divider items. Closes on outside click (configurable via `hideOnOuterClick`).

- **AutoComplete** *(update)* — Moved from `components/autoComplete` to `components/primitives/autoComplete`. Re-exports are preserved; no breaking change.

- **TagGroup** *(update)*
  - Added `tagConfig` prop (`Omit<TagProps, "content" | "onRemove" | "size" | "style">`) for passing additional configuration to each rendered `Tag`.

- **Spinner** *(update)*
  - **Breaking:** `color` prop narrowed from `ElementColor` to `Exclude<ElementColor, ElementColor.Default>`. `ElementColor.Default` is no longer an accepted value.

- **SidePanel** *(update)*
  - **Breaking:** `customWidth` prop type changed from `number` (raw vw integer) to `string` (any CSS length value, e.g. `"320px"`, `"20%"`, `"20vw"`).

- **DateRangePicker** *(update)*
  - Added `asPopover` prop (default `true`). When `false`, the calendar renders inline below the label instead of inside a Popover.

- **ComplexTable** *(update)*
  - `ComplexTableSearchConfig`: added `debounceTime?: number` — delay in ms before the search handler fires; added `wrapperClassName?: string` — CSS class for the wrapper element around the search field.
  - `ComplexTableProps`: added `afterPageLoad?: () => void` — callback invoked after each page load (page change, search or sort); replaces the default scroll-to-top behavior when provided.

- **useComplexTable** *(update)*
  - `UseComplexTableOptions`: added `afterPageLoad?: () => void` — mirrors `ComplexTableProps.afterPageLoad`.

- **Multiselect** *(update)* — Fixed `Checkbox` items rendering without a default style; `style` now defaults to `ElementColor.Default`.

- **Modal** *(update)* — Internal rendering improvements: header controls are now grouped in a wrapper element; improved slot detection for the compound component pattern.

- **Calendar** *(update)* — Fixed: clicking the already-selected day no longer triggers `onChange`.

- **Stepper** *(update)* — `StepItem.icon` now expects a Bootstrap icon name without the `bi-` prefix (e.g. `"check"`) instead of a Font Awesome class.

- **Timeline** *(update)* — `TimelineItem.icon` now expects a Bootstrap icon name without the `bi-` prefix (e.g. `"check"`) instead of a Font Awesome class.

- **OtpInput** *(update)* — Fixed unexpected text selection triggered on focus.

- **Breadcrumbs** *(update)* — Style improvements; icon rendering extracted to a dedicated stylesheet.

- **ContextMenu** *(update)* — Style improvements.

- **ConfirmDialog** *(update)* — Style improvements.

- **RadioGroup** *(update)* — Style fixes.

- **Slider** *(update)* — Style fixes.

- **DateInput** *(update)* — Style fixes.

- **Tag** *(update)* — Style fixes.

- **useComponentOutsideClick** *(update)* — Fixed: detached DOM nodes are now ignored during React re-renders, preventing false-positive "outside click" triggers.

## v1.15.0
- **Chip** *(new)* — Compact element similar to Tag, but with the delete button rendered inside the chip itself. Supports all Tag features: colors, sizes, rounded, light variants, custom colors, `onClick` and `onRemove`.

- **Multiselect** *(update)*
  - Removed `displayMode` and `tagsConfig` props.
  - Added `resultDisplayConfig` prop (`"default"` | `MultiselectResultAsChipDisplayConfig`). `"default"` preserves existing behavior (summary text like "3 items selected"). When a chip config object is provided, selected items are rendered as removable `Chip` components.
  - Chip config supports `position`: `"label"` renders chips inside the dropdown trigger with auto-expanding height; `"belowLabel"` renders chips below the standard label.
  - Chip config extends `ChipProps` (minus `content`, `size`, `onRemove`) — supports `style`, `rounded`, `lightColor`, `customColor`, `className`, `data`, etc.
  - Added optional `containerClassName` for custom styling of the chips container.

- **DateInput** *(new)* — Date input field with masked manual entry and Calendar popover. Supports configurable format (`dd.MM.yyyy`, `MM/dd/yyyy`, etc.), automatic separator insertion, per-character validation (rejects impossible dates like `30.57`), min/max date constraints, locale, all standard input props (sizes, colors, rounded, disabled, readonly, label, hint, validation). Calendar opens on click and closes on date selection or Escape.

- **Date primitive** *(update)* — The native `<input type="date">` wrapper is deprecated since v1.15. Use `DateInput` instead. Will be removed in v1.16.

- **TreeView** *(new)* — Hierarchical tree component for displaying nested data (file explorers, org charts, category trees). Supports expand/collapse, single and multi-selection with parent ↔ child propagation, optional checkboxes with indeterminate state, and full keyboard navigation (arrows, Enter, Space). Uncontrolled by default; becomes controlled when `expandedIds`/`selectedIds` are provided.

- **Popover** *(new)* — Lightweight floating panel anchored to a trigger element; useful for rich tooltips, mini-forms or contextual actions. Compound component: `Popover.Trigger` + `Popover.Content`. Uncontrolled by default; becomes controlled with `visible` + `onToggle`.

- **DateRangePicker** *(new)* — Calendar-based date range selector for booking, reporting and filtering flows. First click sets start, second sets end; live hover preview between dates. Fully controlled.

- **Spinner** *(new)* — Loading indicator for async operations and pending states.

- **EmptyState** *(new)* — Placeholder for empty lists, search results or pages with no data.

- **Stat** *(new)* — KPI / statistics display card for dashboards. Shows a primary metric value with label, optional icon badge and trend indicator (up/down/neutral).

- **OtpInput** *(new)* — One-time password / PIN input rendered as a row of single-character cells. Supports paste, Backspace navigation and arrow keys between cells.

- **Rating** *(new)* — Star-based rating input for reviews and feedback forms. Supports half-star increments and read-only display mode.

- **SegmentedControl** *(new)* — Pill-style option selector (tab bar alternative) for switching between a small set of values. Fully controlled.

- **ImageViewer** *(new)* — Lightbox-style fullscreen overlay for viewing single images and galleries. Supports keyboard navigation and closes on Escape. Fully controlled (`visible` + `onClose`).

- **Menu** *(new)* — Vertical navigation sidebar based on Bulma `.menu`. Supports grouped sections, icons, active item highlight and disabled items.

- **Skeleton** *(new)* — Shimmer placeholders for content loading states. Compound component with sub-variants: `Skeleton.Text`, `Skeleton.Block`, `Skeleton.Avatar`, `Skeleton.Button`.

- **Notification** *(new)* — Toast-like notification system with auto-close and stacking. Requires `NotificationContainer.Provider` as a wrapper around the app/subtree. Programmatic control via `useNotification()` hook (`add`, `remove`, `clear`).

- **TagGroup** *(new)* — Editable tag list for label management, filtering and multi-value inputs. Supports add/remove, duplicate prevention, configurable confirm keys and max tag limit.

- **Tag** *(update)*
  - Added `onRemove?: () => void` — when provided, the component wraps itself in a `<div class="tags has-addons">` and appends an `is-delete` span. The delete span receives the same size class as the tag so they always scale together.

- **ContextMenu** *(new)* — Right-click context menu for any element. Rendered via portal into `<body>`, auto-flips when near viewport edges. Closes on outside click, Escape or scroll.

- **ConfirmDialog** *(new)* — Focused confirmation modal for destructive or important actions. Supports async confirm with loading state. `cancellable` mode prevents closing via backdrop/Escape — user must click a button.

- **Carousel** *(new)* — Slides carousel for image galleries, banners and onboarding flows. Supports Fade and Slide effects, auto-play, loop, dots and arrow navigation. Uncontrolled by default; becomes controlled with `activeIndex` + `onChange`.

- **Alert** *(new)* — Styled message banner for informational, warning or error notices. Optional closable header.

- **AutoComplete** *(new)* — Text input with dropdown suggestions for search and selection. Supports static items (local filter) and async `onSearch` for server-side lookup. Blur validation auto-selects on exact/prefix match or shows an error underline.

- **Badge** *(new)* — Overlay indicator (counter or dot) rendered on the top-right corner of any child element. Useful for unread counts, "new" markers and notification badges.

- **animations.scss** *(new)*
  - Standalone global animation stylesheet (`src/animations.scss`) — import once at the app entry point, then apply animations via `className` on any element.
  - **Infinite** (support pause via `bbr-anim-paused`): `bbr-pulse`, `bbr-spin`, `bbr-spin-reverse`, `bbr-bounce`, `bbr-heartbeat`, `bbr-float`, `bbr-wobble`.
  - **One-time** (re-trigger by changing React `key`): `bbr-shake`, `bbr-fade-in`, `bbr-pop`, `bbr-flip`, `bbr-rubber-band`, `bbr-tada`, `bbr-zoom-in`, `bbr-slide-in-left`, `bbr-slide-in-right`, `bbr-slide-in-down`.
  - `bbr-anim-paused` — pauses any running animation via `animation-play-state: paused`.

- **Avatar** *(new)* — User avatar component with automatic fallback chain: image → initials → icon. Supports status indicator dot (Online/Away/Offline) and multiple shapes (circle, square, rounded square).

- **Calendar** *(new)* — Standalone date-picker panel with day-grid, month-picker and year-picker views. Supports locale, min/max date range, optional Today and Clear footer buttons. Pre-selected value outside min/max is auto-cleared on mount.

- **Card** *(new)* — Generic content container. Compound component with optional `Card.Header`, `Card.Body` and `Card.Footer` sub-components in any combination.

- **Toast** *(new)* — Inline or fixed-position notification banner. Supports auto-close and color variants. Use `fixed` + `position` for viewport-anchored toasts.

- **Tooltip** *(new)* — Hover/click-triggered popup for contextual hints and help text. Compound component: `Tooltip.Hint` (content) + `Tooltip.Target` (anchor). Supports Fade/Slide animation, configurable close behavior (MouseLeave, OutsideClick, Manual) and controlled mode.

- **SidePanel** *(new)* — Sliding side panel with backdrop overlay for detail views, settings and filters. Compound component: `SidePanel.Title` + `SidePanel.Body`. Closes on Escape and backdrop click.

- **ModalWrapper** *(update)*
  - Added compound component pattern: `ModalWrapper.Header`, `ModalWrapper.Body`, `ModalWrapper.Footer`.
  - Only `ModalWrapper.Body` is required; `ModalWrapper.Header` and `ModalWrapper.Footer` are optional.
  - When `ModalWrapper.Body` is detected in children, compound mode activates automatically — legacy `title` / `actions` props are ignored. No breaking change.
  - `ModalWrapper.Header` renders a fully customizable `modal-card-head` — add any content, extra buttons, or icons.
  - `ModalWrapper.Footer` renders a `modal-card-foot` with arbitrary content instead of the `actions` button array.
  - Added `showMaximizeButton` prop (default `false`) — renders a maximize / restore icon button (`arrows-angle-expand` / `arrows-angle-contract`) to the left of the close button.
  - Maximize stretches the modal card to `95vw × 95vh`; restore returns it to its original size. Both transitions are animated.
  - `actions` prop is now optional (defaults to empty array); no breaking change.
### New hooks

- **useDebounce** *(new)* — returns a debounced copy of `value` that only updates after `delay` ms of inactivity.
- **useDebounceHandler** *(new)* — wraps an async handler and returns `[canFire, fire]`; `canFire` is `false` for `debounceTime` seconds after each invocation.
- **usePrevious** *(new)* — stores and returns the previous render's value of any state or prop; returns `undefined` on the first render.
- **useUpdateEffect** *(new)* — identical to `useEffect` but skips execution on the initial render.
- **useTimeout** *(new)* — fires `callback` once after `delay` ms; pass `null` to disable. Auto-clears on unmount or delay change.
- **useInterval** *(new)* — repeats `callback` every `delay` ms; pass `null` to pause without unmounting. Auto-clears on unmount.
- **useEventListener** *(new)* — attaches a typed event listener to `window` (default) or any `HTMLElement` / `Document`; cleans up automatically.
- **useLocalStorage** *(new)* — `useState`-like hook that persists its value to `localStorage`; initialises from storage on first render.
- **useSessionStorage** *(new)* — mirrors `useLocalStorage` API but uses `sessionStorage`; value is cleared when the tab is closed.
- **useClipboard** *(new)* — copies text to the clipboard via the Clipboard API; exposes `{ copy, copied, reset }`. `copied` resets automatically after `resetDelay` ms (default `2000`).
- **useKeyPress** *(new)* — tracks whether a specific `KeyboardEvent.key` is currently held down; returns `boolean`.
- **useFocus** *(new)* — returns `[ref, isFocused]`; attach `ref` to any element to reactively track its focus state.
- **useWindowSize** *(new)* — reactively tracks `{ width, height }` of the browser viewport; updates on every `resize` event.

## v1.14.7
- **Paginator**
  - Added `nextButtonsConfig` prop (`{ previousButtonConfig, nextButtonConfig, style }`) to render Previous/Next navigation as `Button` components with full styling support (`style`, `caption`, `rounded`, `outlined`, `icon`, etc.).
  - Each button is configured independently via `PaginatorDirectionStepButtonConfig` (`Omit<ButtonProps, "onClick" | "disabled" | "size" | "rounded" | "caption">`).
  - Added `style` option in `nextButtonsConfig`: `"aside"` places buttons at outer edges, `"inline"` places them beside page numbers.
  - Added `pageButtonsConfig` prop (`{ default, active }`) to render page number buttons as `Button` components. `default` styles non-active pages, `active` styles the current page.
  - Extracted internal `PaginatorNavButtons` and `PaginatorInternalNavButton` components for rendering the page number list.
  - `showNextButtons` is preserved for backwards compatibility with link-based navigation.

- **ClickableElement**
  - Changed `onClick` type from `ActionFn` (`() => void`) to `(event: MouseEvent<HTMLElement>) => void`. Existing zero-arg handlers remain compatible.

- **BlurableElement**
  - Changed `onBlur` type from `ActionFn` (`() => void`) to `(event: FocusEvent<HTMLElement>) => void`. Existing zero-arg handlers remain compatible.

- **ComplexTable** *(new)*
  - Table component with built-in server-side pagination, search, sorting, and multi-row selection.
  - Designed to be used with the `useComplexTable` hook, which manages paging, search, and sort state and exposes a `tableProps` object to spread directly onto the component. The hook's `loadPage` callback receives `{ offset, limit, search?, sortBy?, sortOrder? }` and returns the new total item count.
  - Multi-row selection is always active when `selectionBarConfig` is provided — no toggle button required.
  - Selection bar supports two layouts: list of buttons (`Button list`, with `actions: ButtonProps[]`) or a split button (`SplitButton`, with `splitButtonConfig: SplitButtonProps`). Both layouts accept `selectedCountPlaceholder` to format the selected count label.
  - Optional `searchConfig` prop enables a toolbar with a search input (`searchPlaceholder`, `noItemsFoundBySearchCaption`, `searchProps`, `containerClassName`).
  - Inner `<Table>` and `<Paginator>` can be further configured via `tableConfig` and `paginatorConfig`.
  - Supports custom row component via `itemComponent`, per-row icon actions via `actions` (`ComplexTableAction`), loading overlay via `loading`, and row click handling via `onRowClick`.

- **Table**
  - Selection checkbox click (`stopPropagation`) now only prevents row click propagation when the click target is inside the checkbox (`.bbr-field`), allowing clicks on the rest of the selection cell to propagate normally.

- **SplitButton**
  - Added `isLoading` prop to display a loading state on the primary button. When active, both the primary button click and the dropdown toggle are disabled (readonly mode).

## v1.14.6
- **SplitButton** *(new)*
  - Added new split-button component with a dropdown of alternative actions.
  - Primary button triggers main action via `onClick`, chevron toggle opens a dropdown list of secondary actions.
  - Supports all `ButtonStyle` variants (Primary, Info, Success, Warning, Danger, Link, etc.).
  - Supports `light`, `outlined`, `rounded`, `disabled`, `size`, `icon` props — consistent with `Button`.
  - Each dropdown action (`SplitButtonAction`) supports `caption`, `icon`, `title`, `disabled`, and its own `onClick`.
  - Actions list is validated at compile-time to contain at least 1 item (non-empty tuple type).
  - Auto-detects available space and opens upward when near the bottom of the viewport.
  - Closes on outside click (configurable via `hideOnOuterClick`).

## v1.14.4
- **Table**
  - Added `ref` support via `forwardRef` for direct access to the underlying `<table>` element.
  - Added multiple row selection feature:
    - `selectable` prop enables a checkbox column for row selection.
    - `selectedRows` prop accepts an array of string keys corresponding to child row `key` props.
    - `onSelectedRowsChange` callback fires when selection changes.
    - Header checkbox supports "select all" with indeterminate state for partial selection.
  - Added `headerCheckBoxConfig` and `rowCheckBoxConfig` props (`Pick<CheckBoxProps, ...>`) for visual customization of selection checkboxes (size, style, rounded, block, etc.).

- **Checkbox**
  - Added `checked` prop for controlled mode (when provided, overrides `defaultValue`).
  - Added `indeterminate` prop for displaying a dash instead of a checkmark (useful for "select all" partial selection).

## v1.14.0
- **ModalWrapper** *(new)*
  - Added new modal window wrapper component based on Bulma modal.
  - Supports `title`, `size`, `className`, `data` props.
  - Action buttons in footer via `actions` prop (array of ButtonProps).
  - Close behavior options: `showCloseButton`, `closeOnBackgroundClick`, `closeOnEscape`.
  - Keyboard support: close on Escape, optional `onEnterPress` handler.

- **Number**
  - Added the `resetToDefaultOnBlur` prop: when enabled, resets the value to `defaultValue` (or `0` if not specified) on focus out if the field is empty.

- **Search**
  - Added optional search icon (magnifying glass) via `showIcon` prop. Icon size matches the input field size.

- **Switch** *(new)*
  - Added new toggle/switch component with Bulma styling.
  - Supports `size`, `style` (color), `label`, `name`, `onValueChange`, `defaultValue`, `className` props.
  - Additional style options: `rounded` (pill shape), `outlined`, `thin`, `rtl` (right-to-left mode).
  - Supports form label mode via `isFormLabel` prop.

- **Slider** *(new)*
  - Added new range/slider component with Bulma styling.
  - Supports `min`, `max`, `step`, `size`, `style` (color), `defaultValue`, `onValueChange`, `className` props.
  - Additional options: `showValue` (tooltip with current value), `showMinMax` (min/max labels), `showProgress` (filled track).
  - Supports vertical mode via `vertical` prop with configurable height.
  - Circle style thumb available via `circle` prop.
  - Added `valuePosition` prop to position the value tooltip below the slider (`"bottom"`) in horizontal mode.
  - Tooltip positioning now adjusts based on thumb size for all sizes (Small, Normal, Medium, Large).
  - Custom value formatting via `valueFormatter` callback.

- **RadioGroup** *(new)*
  - Added new radio group component for single selection from multiple options.
  - Supports `items`, `value`, `onValueChange`, `size`, `style` (color), `name`, `className` props.
  - Additional style options: `horizontal` (row layout), `block` (filled background), `circle`, `withoutBorder`, `hasBackgroundColor`.
  - Each item can be individually disabled.

- **Stepper** *(new)*
  - Added new stepper/progress indicator component for multi-step workflows.
  - Supports `steps`, `currentStep`, `size`, `color`, `className` props.
  - Additional options: `vertical` (vertical layout), `showNumbers` (step numbers vs checkmarks), `showConnectors` (lines between steps), `animated` (connector animations).
  - Clickable steps support via `clickable` and `onStepClick` props for navigating to completed steps.
  - Each step can have a title, description, and optional custom icon.

- **Timeline** *(new)*
  - Added new timeline component for displaying chronological events.
  - Supports `items`, `size`, `color`, `className` props.
  - Layout options: `leftAligned` (default, markers on left) or centered mode with alternating content.
  - Additional options: `showConnectors`, `animated` (fade-in animation), `hollow` (outlined markers).
  - Supports `showTimestampsSeparate` for displaying timestamps on opposite side in centered mode.
  - Each item can have title, content, timestamp, icon, marker, and individual color override.

- **TimePicker** *(new)*
  - Added new time input component for hours/minutes/seconds selection.
  - Supports `defaultValue`, `onValueChange`, `size`, `style`, `name`, `className` props.
  - Time value represented as object with `hours`, `minutes`, and optional `seconds` fields.
  - Additional options: `showSeconds` (enable seconds input), `step` (value increment in seconds), `min`, `max` (time range limits).
  - Supports all standard input features: `rounded`, `loading`, `disabled`, `readonly`, validation states, labels, and hints.

## v1.2.0
- **Accordion**
  - Fixed an issue where the height changed incorrectly when the component’s `size` prop was updated.
  - Fixed an issue where the `onToggle` callback was triggered on the initial render.

- **Anchor**
  - Component is now marked as deprecated. Use the native `<a>` element instead.

- **Breadcrumbs**
  - Fixed an issue with applying the positioning prop.
  - Updated the breadcrumb model (see type definition).

- **Button**
  - Introduced the `style` prop, which replaces the old `type` prop. Typing has been updated to use `enum ButtonStyle`.

- **Dropdown**
  - Made the `placeholder` and `hideOnOuterClick` props optional.
  - Made the `value` prop required, while allowing `undefined`.
  - Fixed visual styles for the disabled state.
  - When the item list is empty or when no items are found in search mode, the dropdown displays its text in *italic* and gray.

- **File**
  - Added missing styles for the disabled state.

- **Icon**
  - When the `onClick` prop is provided, the `is-clickable` CSS class is now added automatically to make the element interactive (see Bulma documentation).
  - Updated CSS class names related to button sizes.

- **Multiselect**
  - Made the `placeholder` and `hideOnOuterClick` props optional.

- **Paginator**
  - Added error handling for the case when `currentPage > count` (see props).
  - Made the `currentPage` prop required since it is used for internal rendering.

- **Search**
  - Fixed an issue where the button did not have rounded corners.

- **Table**
  - Adjusted prop typings and removed the generic parameter to simplify usage.
  - Made the `children` prop required since it represents the main content of the table.

- **All input controls**
  - Updated the `onValueChange` callback signature to support `nullable` values, depending on the component;
  - Updated the `ValidationState`: `messages` property has been made optional.

- **Checkbox**
  - Updated requirements for members of the `label` prop.
  - Fixed a mismatch between the component size and the form label size.

- **Password**
  - Ensured the show/hide password icon scales when the control size changes.
