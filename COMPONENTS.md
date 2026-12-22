# Components

Full catalog of the components shipped with `@bodynarf/react.components`.
Live demo of every component: https://bodynar.github.io/bodynarf.react-components/

<!-- COMPONENTS.json:inputs -->
## Inputs

Every field takes a stable `id` and `name`, `required`, and gives its `<input>` through `ref`. A hint and a validation message are linked to the field with `aria-describedby`.

 - **AutoComplete** — text input with a suggestion dropdown (static list or async search with debounce)
 - **Checkbox** — checkbox drawn by the styles of the library (sizes, colors, circle and block variants); controlled (`checked`) or uncontrolled
 - **Color** — color picking with an optional preview element
 - **DateInput** — masked manual date entry with a calendar popover, configurable format and min/max bounds
 - **DateRangePicker** — calendar-based date range selector with a live hover preview; a range of one day can be picked
 - **MaskInput** *(new in v1.17)* — text input with a mask (tokens `9`, `a`, `A`, `*`, literals, an optional part, or an array of RegExp); controlled (`value`) or uncontrolled
 - **Multiline** — textarea with fixed/autosized height; controlled (`value`) or uncontrolled
 - **NumberInput** — numeric input with step, min / max and reset-on-blur
 - **Password** — password input with an optional visibility toggle
 - **RadioCardGroup** — single selection from card-like options laid out in a grid; takes the props of the other fields (`label`, `ariaLabel`, `hint`, `validationState`, …)
 - **RadioGroup** — group of radio buttons drawn by the styles of the library, vertical or horizontal; controlled (`value`) or uncontrolled (`defaultValue`); takes the props of the other fields (`label`, `ariaLabel`, `hint`, `validationState`, …)
 - **Slider** — range input with value, min/max labels and a progress track
 - **Switch** — toggle switch (rounded, outlined, thin, RTL variants); `role="switch"`
 - **Text** — single line text input; controlled (`value`) or uncontrolled
 - **TimePicker** — time input: masked typing or picker popover (hours / minutes / seconds, 12h AM/PM); `periodToggleLabel` names the AM/PM button, `columnLabels` name the columns of the picker

<!-- COMPONENTS.json:buttons-and-menus -->
## Buttons and menus

 - **Button** — standard button with styles, sizes, icons and loading state; a loading or static button takes no click and keys, like a disabled one
 - **ButtonGroup** — attached buttons sharing one style, horizontal or vertical; `ariaLabel` names the group
 - **SplitButton** — primary action plus a dropdown of alternatives; `toggleLabel` names the toggle button
 - **MenuButton** — icon button opening a dropdown of actions; `toggleLabel` names the toggle button
 - **DropdownMenu** — popover menu (items, separators, headers) over any trigger
 - **ToggleButton** — pressable button with an active state
 - **ToggleButtonGroup** — attached toggle buttons with single (radio) or multiple (checkbox) selection; optional deselection in the single mode, keyboard navigation (arrows, `Home` / `End`) and the group `disabled`
 - **FloatButton** — floating action button pinned to a screen corner; `ariaLabel` names the button
 - **ActionBar** — floating panel with actions for selected items; `closeLabel` names the close (×) button
 - **Burger** *(new in v1.17)* — «burger ↔ cross» toggle button (the Bulma `navbar-burger`): sizes; the state is set from the parent with `opened`; `ariaLabel` names the button

<!-- COMPONENTS.json:navigation -->
## Navigation

 - **Breadcrumbs** — navigation chain with separators and optional icons
 - **Paginator** — pagination with page-number windows and configurable prev/next buttons
 - **Tabs** — tabbed content switching (with optional icons); keyboard navigation (arrows, `Home` / `End`)
 - **Stepper** — step indicator, horizontal or vertical; `panel` variant renders attached flag steps
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **Timeline** — vertical chronological timeline
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **TableOfContents** — scrollspy contents list with smooth scrolling
 - **Dropdown** — select-like dropdown based on div elements & css *(requires icon)*

<!-- COMPONENTS.json:overlays-and-feedback -->
## Overlays and feedback

The overlays are drawn from a portal at the end of `body` and stacked: a key goes to the top overlay only.

 - **Modal** (`ModalWrapper`) — modal window with header/body/actions; the focus stays inside and returns on close, Escape closes it (`closeOnEscape`); `closeLabel`, `maximizeLabel`, `restoreLabel` and `ariaLabel` name the controls and the window
 - **ConfirmDialog** — confirmation modal with configured buttons; the focus stays inside, Escape calls `onCancel` while `dismissible` is `true` and `isLoading` is `false`
   - deprecated: `cancellable` — use `dismissible` (since v1.17, removed in v1.18)
 - **SidePanel** — sliding side panel; `ariaLabel` names it without a title, Escape calls `onClose`
 - **FloatingWindow** *(new in v1.17)* — draggable card fixed on the viewport (drag handle, axis lock, viewport constraints, stacking order, `width`); compound: `FloatingWindow.Header` / `FloatingWindow.Body` slots, the default header and body without them; `FloatingWindow.Close`; Escape calls `onClose` while the window is the top overlay
 - **FloatingPanel** *(new in v1.17)* — card with any content fixed near a screen edge, without an overlay: `opened`, `position` (a corner name or offsets in px), `size` as the width, an optional close (×) button; Escape calls `onClose` while the panel is the top overlay
 - **Popover** — floating panel anchored to a trigger, opened by a click or by hovering it (compound: `Popover.Trigger` / `Popover.Content`); the trigger carries `aria-expanded` / `aria-controls` / `aria-haspopup`, `popupRole` tells what the panel is; Escape and Tab leaving the panel close it
 - **Tooltip** — hint on hover and on keyboard focus with open / close delays (compound: `Tooltip.Hint` slot)
 - **ContextMenu** — context menu invoked by a trigger, by Shift+F10 or by the context menu key; `role="menu"` with the arrow-key navigation; `ariaLabel` names it
 - **Notification** — toast notifications via `NotificationContainer` + `useNotification`; the container is a polite live region
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **Toast** — lightweight toast messages; every toast is a `status` live region, `closeLabel` names its close button
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)

<!-- COMPONENTS.json:layout -->
## Layout

 - **Card** — Bulma card wrapper
 - **Center** — absolute centering of content relative to a positioned parent
 - **Stack** *(new in v1.17)* — flexbox column with a gap: an item is as wide as the stack; `align`, `justify` (works when the stack is taller than its items), `reverse` (the column from the bottom edge), `gap` (a number is rem)
 - **Toolbar** *(new in v1.17)* — flex container for controls of different kinds (compound: `Toolbar.Divider`): a row or a column with a gap between the items and divider lines between the groups; sizes, a `boxed` variant, an optional border; `align`, `gap` and `justify` like the other containers, `ariaLabel` names the toolbar; `role="toolbar"` with one Tab stop and arrow-key navigation between the controls
 - **Space** *(new in v1.17)* — empty block of a given height (`h`) and width (`w`): a gap of its own size between the neighbouring elements; a named size (the size of Bulma with that name), a number of pixels or any CSS value
 - **Group** *(new in v1.17)* — flexbox row with a gap: the items are centered and wrap by default; `align`, `justify`, `wrap`, `reverse` (the row from the right edge), `gap` (a number is rem), `grow` with `preventGrowOverflow` (equal shares of the row)
 - **Flexbox** *(new in v1.17)* — generic flexbox container without a gap of its own: `direction` (a row by default), `align` (`stretch`), `justify`, `wrap` (`nowrap`), `gap`, `rowGap`, `columnGap` (a number is rem)
 - **Accordion** — collapsible panel with the `Accordion.Header` slot; keyboard-operable header
   - deprecated: `caption` — use `Accordion.Header` (since v1.16, removed in v2.0)
 - **Carousel** — sliding carousel of arbitrary content
 - **Menu** — vertical Bulma menu

### Layout defaults

`Stack`, `Group`, `Flexbox` and `Toolbar` share the `align`, `gap` and `justify` props (the `LayoutElement` type). A string is any CSS value used as is.

| | Stack | Group | Flexbox | Toolbar | Space |
|---|---|---|---|---|---|
| Direction | column (`reverse`) | row (`reverse`) | `direction` (`row` by default) | `orientation` (`horizontal` by default) | — |
| Wrap | never | `wrap` (`wrap` by default) | `wrap` (`nowrap` by default) | always | — |
| `align` by default | `stretch` | `center` | `stretch` | `center` (`flex-start` in a column) | — |
| `justify` by default | `flex-start` | `flex-start` | `flex-start` | `flex-start` | — |
| Gap by default | `1rem` | `1rem` | `0` | by `size` (see below) | — |
| A number in a size | rem | rem | rem | rem | px |

 - The gap of a `Toolbar` follows its `size`: `0.375rem` in `small`, `0.5rem` in `normal`, `0.75rem` in `medium`, `1rem` in `large`.
 - `Space` is sized with `h` and `w`: a named size (the size of Bulma with that name), a number of pixels or a CSS value.

<!-- COMPONENTS.json:content-display -->
## Content display

 - **Icon** — Bootstrap Icons glyph; with `onClick` it is a `<button>` named by `ariaLabel` or `title`, without it the icon is hidden from screen readers unless it has `ariaLabel`
 - **Tag** — tag with colors, icons (including icon-only), outlined/light variants and a delete button named by `removeLabel`; with `onClick` the tag is a `<button>`
   - deprecated: `lightColor` — use `light` (since v1.17, removed in v1.18)
 - **TagGroup** — editable group of tags: a tag is confirmed by Enter or a comma, a pasted comma-separated list is split, Backspace removes the last tag; `label`, `id` and `name` turn it into a form field, `onReject` reports a tag that was not added
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **Chip** — compact tag with an inner delete button named by `removeLabel`
   - deprecated: `lightColor` — use `light` (since v1.17, removed in v1.18)
 - **Badge** — small count/label badge over its content; it is drawn with a `value` above zero, with `showZero` or with a `dot`
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **Alert** — inline message block; the close (×) button of its header is rendered only with `onClose` and is named by `closeLabel`
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **Progress** — progress bar with percentage and indeterminate state
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **Spinner** — loading indicator
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **Skeleton** — loading placeholder
 - **EmptyState** — placeholder for empty lists/results
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **Stat** — compact statistic tile: value with label, optional trend and icon badge; `box` or no wrapper, sizes, prefix / suffix, value color, loading state, icon as a name or a React node
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **DataList** *(new in v1.17)* — list of «label — value» pairs (compound: `DataList.Item` / `DataList.Label` / `DataList.Value`); horizontal or vertical, with optional dividers and sizes
 - **List** *(new in v1.17)* — ordered or unordered list (compound: `List` + `List.Item`) with optional icons instead of the markers, sizes and nesting
 - **Rating** — star rating (half stars, clearable, readonly)
 - **SegmentedControl** — segmented single-choice control: a radio group with one Tab stop and arrow-key navigation, named by `ariaLabel`; the option values keep their type in `onChange`
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **CircularMeter** — SVG circular progress meter, optionally interactive; a read-only ring can be divided into colored sections with tooltips
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)
 - **SemiCircleMeter** *(new in v1.17)* — read-only SVG half-ring (semi-circle progress meter): the arc, sizes and colors of `CircularMeter`, the caption outside the SVG; the fill direction, the range and the `step` (digits of the value in the caption) and `transitionDuration` are configurable
 - **Avatar** — user avatar (image, initials or icon) with a status dot; `ariaLabel` names a clickable avatar, `textColor` recolors the text on a custom `color`
 - **AvatarGroup** — overlapping avatar stack with a `+N` overflow popover; a member is named in it by its `label`, `alt` or `initials`
 - **ImageViewer** — image with a fullscreen viewer
 - **Calendar** — standalone month calendar with footer buttons; `allowSameDaySelect` lets the selected day be picked again, `firstDayOfWeek` sets the first column

<!-- COMPONENTS.json:data-and-files -->
## Data and files

 - **Table** — table with sortable headers and multi-row selection
 - **ComplexTable** — table with built-in pagination, search and sorting; `rowActionsLabel` names the group with the actions of a row
 - **TreeView** — hierarchical tree with checkboxes and keyboard navigation
   - deprecated: `onSelect` — use `onSelectionChange` (since v1.17, removed in v2.0)
 - **DndList** — reorderable list via native drag-and-drop
 - **Search** — search bar with an optional search button; `clearTitle` names the clear button
 - **Multiselect** — dropdown with multiple selection (plain or chips result) and an optional search field; controlled (`value`) or uncontrolled
 - **File** — file upload with type filtering and a boxed variant
 - **Dropzone** — drag-and-drop file area with idle/accept/reject slots; `onReject` receives the files that do not match `accept`
 - **OtpInput** — one-time password input; `ariaLabel` names the group, `getCellLabel` names a cell
   - deprecated: `color` — use `style` (since v1.16, removed in v1.18)

## CSS utilities

 - `styles/tokens.scss` — the `--bbr-*` design tokens (colors and the focus ring); every component that uses a token imports it, so the tokens come together with the first imported component. Import it by hand only where the tokens are used without any component
 - `animations.scss` — reusable animation classes (`bbr-pulse`, `bbr-spin`, `bbr-bounce`, …) and **BorderBeam** — animated rotating border ring (`.bbr-border-beam--*`); include it by hand (`@use "@bodynarf/react.components/animations.scss"`). A one-time animation (`bbr-fade-in`, `bbr-zoom-in`, `bbr-pop`, …) ends with `transform: none`, so an element that keeps it does not trap `position: fixed` layers opened inside it

## Hooks

Import from `@bodynarf/react.components/hooks`.

 - **useAnchoredPosition** — position of an element next to its anchor for `position: fixed`: flipped to the other side when there is no room, kept inside the viewport, followed on scroll and resize
 - **useClipboard** — copy text to the clipboard and the `copied` flag
 - **useComplexTable** — state of a `ComplexTable` with server-side pagination, search, sorting and selection
 - **useComponentOutsideClick** — invoke a handler on a click outside of a component
 - **useControllableState** — the value of a field in the controlled (`value`) and uncontrolled (`defaultValue`) modes
 - **useDebounce** — debounced copy of a value
 - **useDebounceHandler** — cooldown event handler
 - **useDelayedVisibility** — show / hide with delays (`visible`, `show`, `hide`, `scheduleHide`, `cancel`)
 - **useElementRef** — ref of a DOM element for the React 18 and React 19 types alike
 - **useEventListener** — window/document/element listener with automatic cleanup
 - **useFocus** — `[ref, focused]`: whether an element has the focus
 - **useHoverFocus** — mouse and focus handlers of the elements that keep a hover-opened layer open
 - **useInterval** — repeated callback with a fixed delay
 - **useIsomorphicLayoutEffect** — `useLayoutEffect` that is safe on the server
 - **useKeyboardNavigation** — roving tabindex by the WAI-ARIA pattern: the arrow keys, `Home` and `End` move the focus between the items of a container
 - **useLocalStorage** — state persisted in localStorage
 - **useMergeRefs** — one callback ref for several refs
 - **useMount** / **useMountWithUnsubscribe** / **useUnmount** — mount/unmount lifecycle handlers
 - **useOverlay** — the base of the overlays: the portal, the layer stack, the scroll lock, the focus trap and return
 - **usePagination** — pagination config bound to the Paginator component
 - **useKeyPress** — whether a key is held down
 - **usePrevious** — previous value of a state or prop
 - **useSessionStorage** — state persisted in sessionStorage
 - **useStableId** — an `id` that stays the same between renders and is unique on the page: the given one or a generated one
 - **useTimeout** — delayed callback
 - **useUpdateEffect** — useEffect that skips the initial render
 - **useWindowSize** — width and height of the window
 - **Focus utilities** — `getTabbableElements`, `getTabStopIndex`, `focusElement`, `getTabNeighbour`, `isTabLeaving`, `moveFocusByTabFrom`

## Utils

Import from `@bodynarf/react.components/utils`.

 - **getClickableElementProps** — `role`, Tab stop and Enter / Space for an element that works like a button
 - **getInertAttributes** — hides a hidden element from the keyboard and screen readers (`inert`)
 - **getFieldAriaAttributes** — `aria-describedby` and `aria-invalid` of a field from its `id`, `hint` and `validationState`
 - **getSizeValue** — a size prop as a CSS value (a number in rem or px)
 - **getElementColorClassName** / **getPositionClassName** / **getSizeClassName** — class modifiers from the `style`, `position` and `size` props; the color class is empty for an unset color and for `ElementColor.Default`
 - **getFieldColor** / **getStyleClassName** — the color of a field and its class: `Danger` or `Success` by the `validationState`, the `style` prop otherwise
 - **getButtonStyleClassName** — `is-<style>` class of a button, `is-default` included
 - **shouldOpenUpward** — whether a list shown under an element does not fit the window and there is more room above it
 - **mapDataAttributes** — the `data` prop as `data-*` attributes
 - **applyMask** / **getMaskCaret** — the mask engine of `MaskInput`
 - **calculatePosition** — where a floating element goes next to its anchor
 - **warnInDevelopment** — `console.warn` outside `production`
 - **createLabelRouter** — the field variant with and without a label from one component pair; typed by the props of the field
