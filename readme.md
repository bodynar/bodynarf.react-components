# About
Small library with react components based on Bulma CSS framework&nbsp; <a href="https://bulma.io" title="Bulma css framework">
	<img
    	src="https://bulma.io/assets/images/made-with-bulma.png"
    	alt="Made with Bulma"
    	width="128"
    	height="24"/>
</a>

Upgrading from 1.x? Follow the [2.0 migration guide](MIGRATION.md) before updating.

## Requirements

- [React](https://reactjs.org/) 18.1 or newer; React 19 works as well
- [Bulma](https://bulma.io/) 0.9.4 or newer: the components are built on its classes, so import its styles in the application
  before the styles of the components (see «Styles»)
- [Sass](https://sass-lang.com/): every component imports its own `.scss` file and the bundler of the application compiles it.
  `sass` is a peer dependency of the package, install it in the project (`npm install --save-dev sass`) and let the bundler
  process `.scss` files from `node_modules` (Vite does it by default). No Sass load paths or shared variables file are needed
- A browser with `color-mix()` and `:has()` support: Chrome 111, Firefox 121, Safari 16.2 or newer.
  The animated border beam (`.bbr-border-beam`) needs `@property` as well: Firefox 128 and Safari 16.4 or newer,
  in the older versions the beam does not move
- [@bodynarf/utils](https://www.npmjs.com/package/@bodynarf/utils): the components use its helpers, so it is a peer dependency of the package.
  Install it together with the package
- [Bootstrap Icons](https://icons.getbootstrap.com/): the glyphs of `Icon` and of every component that draws an icon come
  from this font — a button with `icon`, the close button of a panel, `Dropdown`, `TreeView` and about forty components
  in all. It is a peer dependency of the package (1.11.3 or newer): install it together with the package and import its
  stylesheet (see «Quick start») — without the font the icons are empty

## Installation
```bash
npm install @bodynarf/react.components @bodynarf/utils bulma bootstrap-icons
npm install --save-dev sass
```

The package is published as compiled JavaScript, TypeScript declarations and `.scss` sources; there is no prebuilt CSS bundle.

## Quick start

In the entry module of the application Bulma comes before the components, and the icons need their font. Every component
brings its own styles, nothing else is imported by hand (see «Styles»).

```tsx
import "bulma/css/bulma.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

import { createRoot } from "react-dom/client";
import { Button, Text } from "@bodynarf/react.components";

createRoot(document.getElementById("root")!).render(
    <form>
        <Text label={{ caption: "Email" }} name="email" />
        <Button caption="Sign in" type="submit" />
    </form>
);
```

## Dropdown form values

For a selected city with `value="MSK"`, `displayValue="Moscow"` and field name `city`, the current submission rules are:

| State | `FormData.get("city")` |
|---|---|
| Button trigger | `"MSK"` |
| Searchable, showing the selection | `"Moscow"` |
| Searchable, while typing | The current query |
| Empty selection and empty query | `""` |
| Disabled | `null` (field omitted) |

If a server needs the selected code, keep the selected item in state via `onSelect`.
Use `value={city}` and `onSelect={setCity}`. In the submit handler, reject an empty selection and replace the text with
`data.set("city", city.value)` before sending. Typing can leave the previous selection in place. If the query must
match the selection, also check that the displayed text equals `city.displayValue`. The `required` flag on a search
field checks for non-empty text. On a button trigger it communicates the requirement to assistive technology only.

## ComplexTable result announcements

Pass `resultAnnouncement` with the rows of an accepted response. Use a fresh string or number as the key for
each successful result, even if the message is identical. Keep that key across renders and selection changes.
The application supplies the localized text. If the total is unknown, a page number alone is enough.

```tsx
<ComplexTable
    headings={headings}
    items={page.items}
    noItemsCaption="No matches"
    loading={pending}
    resultAnnouncement={{ key: page.requestId, text: page.localizedSummary }}
/>
```

Discard late responses in the application. Keep the last accepted key on cancellation or failure. While loading,
the table suppresses new results. Empty messages are silent. Omit the prop when a search panel already announces
the result. The [example](examples/src/complexTable/index.tsx) covers repeated searches, empty pages and external announcements.

## Demo
Demo of using all components can be found on https://bodynar.github.io/bodynarf.react-components/ (or open latest build in github repository)

### Course registry

Run `npm ci`, `npm --prefix examples ci` and `npm run dev` from the repository root. Open `/#/registry` on
the local Vite server. The [example](examples/src/registry/index.tsx) uses 16 fictional courses and
requires no backend, private package or branded assets.

- Select **Draft** under **Status**. **All** still counts the entire catalog (16 courses).
  **Filtered** counts the five drafts before pagination. Changing the scope keeps selected rows.
- The header checkbox selects the current page. Sort by **Course** or change pages to keep your selection.
  Changing search, status or format clears it. Open a course title and go back to restore focus.
  **Return without this course** simulates a missing record. **Restore catalog** brings it back.
- Switch between **Original**, **Light** and **Dark** or toggle **Compact** without losing the query.
  The neutral [theme fixture](examples/src/registry/neutral.css) uses the generated roles scoped to this page.
- Choose **Delayed** and expand **Simulate responses**. Hold a response, change a filter, then deliver
  or reject the held request. Only the latest result should appear. Try **Fail request** and **Retry**,
  or **Hold response** and **Cancel**. **Invalid ID** tests rejection, **Omit summary** leaves the counts
  unavailable and **Empty source** distinguishes an empty catalog from a search with no matches.

Use Node 22.18+ and run `node --test visual/catalog.test.mjs` to check the fixture and the data. To compare imports, run
`node examples/measure-imports.mjs <previous-dist> dist` with both built package directories.
The script measures minified JS and CSS for the same six components and color enum, excluding React,
React DOM and the shared utilities. It writes no build files.

## Components
The full catalog of components, CSS utilities and hooks lives in [COMPONENTS.md](./COMPONENTS.md).
The changes of every version are listed in [changelog.md](./changelog.md), which is built from `changelog.json` by `node scripts/generate-changelog-md.mjs`.

## Description
Mostly all components have root css class with `bbr-` prefix. BBR - Bodynarf Bulma React

## Imports

A component is imported from the root of the package or from its folder. The production bundle is the same in both cases:
the package has no side effects outside the style files, so the bundler keeps the modules of the used components alone.

```ts
import { AutoComplete, Button } from "@bodynarf/react.components";
import AutoComplete from "@bodynarf/react.components/components/primitives/autoComplete";
```

The other public entries are `@bodynarf/react.components/types`, `@bodynarf/react.components/hooks` and `@bodynarf/react.components/utils`.
A file inside a folder (`…/components/button/component`) is internal: such an import works today, but no version guarantees it.

## Styles

Nothing has to be imported by hand: each component brings its own styles. The one rule is the order: the styles of Bulma
come first. Both style the same elements (`.button`, `.box`) and the rule that comes later wins, so with Bulma last
a `FloatButton` loses its round shape and a `SegmentedControl` its layout. Import Bulma in the entry module, before
the first import of a component: `import "bulma/css/bulma.min.css";` at the top of the file.

The library tokens are CSS variables with the `--bbr-` prefix. Each one follows the Bulma variable of the same name
and can be overridden on `:root` or on any wrapper element:
```css
:root {
    --bbr-primary: #7950f2;
}
```

The global tokens are listed below. The table is generated from `src/styles/tokens.scss` by
`scripts/generate-readme-tokens.mjs`, which `npm run dryrun` runs. A token follows the Bulma variable of the same name;
Bulma 0.9.4 sets its colors as Sass variables and has no CSS variables, so the default value is applied until the
application defines the variable — Bulma 1 does it by itself. «—» marks a token of the library itself.

<!-- tokens:start — generated from src/styles/tokens.scss by scripts/generate-readme-tokens.mjs, do not edit by hand -->
| № | Token | Bulma variable | Default value |
|---|---|---|---|
| 1 | `--bbr-black` | `--bulma-black` | `#0a0a0a` |
| 2 | `--bbr-white` | `--bulma-white` | `#fff` |
| 3 | `--bbr-white-bis` | `--bulma-white-bis` | `#fafafa` |
| 4 | `--bbr-white-ter` | `--bulma-white-ter` | `#f5f5f5` |
| 5 | `--bbr-background` | `--bulma-background` | `#f5f5f5` |
| 6 | `--bbr-grey-darker` | `--bulma-grey-darker` | `#363636` |
| 7 | `--bbr-grey-dark` | `--bulma-grey-dark` | `#4a4a4a` |
| 8 | `--bbr-grey` | `--bulma-grey` | `#7a7a7a` |
| 9 | `--bbr-grey-light` | `--bulma-grey-light` | `#b5b5b5` |
| 10 | `--bbr-grey-lighter` | `--bulma-grey-lighter` | `#dbdbdb` |
| 11 | `--bbr-text` | `--bulma-text` | `#4a4a4a` |
| 12 | `--bbr-text-strong` | `--bulma-text-strong` | `#363636` |
| 13 | `--bbr-primary` | `--bulma-primary` | `#00d1b2` |
| 14 | `--bbr-primary-light` | `--bulma-primary-light` | `#ebfffc` |
| 15 | `--bbr-primary-dark` | `--bulma-primary-dark` | `#00947e` |
| 16 | `--bbr-link` | `--bulma-link` | `#485fc7` |
| 17 | `--bbr-link-light` | `--bulma-link-light` | `#eff1fa` |
| 18 | `--bbr-link-dark` | `--bulma-link-dark` | `#3850b7` |
| 19 | `--bbr-info` | `--bulma-info` | `#3e8ed0` |
| 20 | `--bbr-info-light` | `--bulma-info-light` | `#eff5fb` |
| 21 | `--bbr-info-dark` | `--bulma-info-dark` | `#296fa8` |
| 22 | `--bbr-success` | `--bulma-success` | `#48c78e` |
| 23 | `--bbr-success-light` | `--bulma-success-light` | `#effaf5` |
| 24 | `--bbr-success-dark` | `--bulma-success-dark` | `#257953` |
| 25 | `--bbr-warning` | `--bulma-warning` | `#ffe08a` |
| 26 | `--bbr-warning-light` | `--bulma-warning-light` | `#fffaeb` |
| 27 | `--bbr-warning-dark` | `--bulma-warning-dark` | `#946c00` |
| 28 | `--bbr-danger` | `--bulma-danger` | `#f14668` |
| 29 | `--bbr-danger-light` | `--bulma-danger-light` | `#feecf0` |
| 30 | `--bbr-danger-dark` | `--bulma-danger-dark` | `#cc0f35` |
| 31 | `--bbr-primary-invert` | — | `color-mix(in srgb, var(--bbr-black) 70%, transparent)` |
| 32 | `--bbr-link-invert` | — | `var(--bbr-white)` |
| 33 | `--bbr-info-invert` | — | `var(--bbr-white)` |
| 34 | `--bbr-success-invert` | — | `color-mix(in srgb, var(--bbr-black) 70%, transparent)` |
| 35 | `--bbr-warning-invert` | — | `color-mix(in srgb, var(--bbr-black) 70%, transparent)` |
| 36 | `--bbr-danger-invert` | — | `var(--bbr-white)` |
| 37 | `--bbr-rating-star` | — | `#f5a623` |
| 38 | `--bbr-focus-ring` | `--bulma-link` | `#485fc7` |
| 39 | `--bbr-radius` | — | `4px` |
| 40 | `--bbr-radius-pill` | — | `9999px` |
<!-- tokens:end -->

The `*-invert` tokens are the text color on a solid fill of the color. `--bbr-focus-ring` is the focus ring of the elements
that have no native one, `--bbr-rating-star` the color of the `Rating` star, `--bbr-radius` the corner radius of the controls
and the panels, `--bbr-radius-pill` the radius of the pill shapes and of the round buttons. The variables of a single
component (`--bbr-toolbar-gap`, `--bbr-calendar-*`, …) are not listed here.

The animation classes (`.bbr-pulse`, `.bbr-fade-in` and the other `.bbr-*` ones, `.bbr-border-beam`) are a separate file
that no component imports. Include it when they are used:
```ts
import "@bodynarf/react.components/animations.scss";
```

### Local Button themes

Set the optional variables on a parent with `data-bbr-theme`. Choose any attribute value and scope the declarations
to that parent. Remove the attribute to restore the previous styles. No provider or theme package is required.

```css
[data-bbr-theme="panel"] {
    --bbr-button-primary-bg: var(--bbr-grey-darker);
    --bbr-button-primary-hover-bg: var(--bbr-black);
    --bbr-button-primary-active-bg: var(--bbr-white-ter);
    --bbr-button-primary-text: var(--bbr-white);
    --bbr-button-primary-active-text: var(--bbr-black);
    --bbr-focus-ring: var(--bbr-black);
    --bbr-button-radius: 6px;
    --bbr-button-height-normal: 36px;
}
```

For Dark use `--bbr-button-dark-bg`, `--bbr-button-dark-hover-bg` (also used while pressed) and
`--bbr-button-dark-text`. Use CSS colors and nonnegative lengths. The height is a minimum for Normal only.
Rounded buttons keep their radius. Light, outlined and static variants keep their existing styles.

Button checks each inherited role with CSS `@container style()`. A missing role leaves the corresponding Bulma
or application rule in effect. Browsers without style queries keep the original Button styling. Define the complete
color set for each variant you use and check text and focus contrast on your surfaces. With a themed fill or text,
Button switches colors without a transition and uses `--bbr-focus-ring` on keyboard focus. See the
[side-by-side example](examples/src/button/themes/index.tsx) tested with Bulma 0.9.4 and 1.0.4.

### Local summaries and text statuses

In the [summary example](examples/src/stat/themes/index.tsx), a `Group` holds two `Stat` metrics. An `Icon`
accompanies the heading, and each `DataList.Item` pairs a `DataList.Label` with a `DataList.Value`.
Set the roles on a parent with `data-bbr-theme`. As with Button, these rules require CSS style queries.

- `--bbr-surface` supplies the boxed Stat background and enables `--bbr-text` for ordinary metrics and detail
  values. Explicit metric colors take precedence. Set `--bbr-text-muted` for labels.
- At Normal size, use the font shorthands `--bbr-type-metric` for metrics and `--bbr-type-label` for labels.
  Stat applies each shorthand only while its matching size remains at the default
  (`--bbr-stat-value-size: 2rem` or `--bbr-stat-label-size: 0.85rem`).
- Give each plain Tag a string `content`. The optional `iconLeft={{ name: "circle-fill" }}` is decorative.
  Use `--bbr-tag-success-bg` and `--bbr-tag-success-text` for Success, `--bbr-tag-warning-bg` and
  `--bbr-tag-warning-text` for Warning, and `--bbr-tag-neutral-bg` and `--bbr-tag-neutral-text` for Default.
  Set `--bbr-tag-radius` for non-rounded statuses. Clickable, removable, icon-only, custom, outlined and light
  tags and other colors keep their existing appearance. Use Badge separately for an overlaid count.

### Local filter themes

Use the same parent attribute and style query support as Button. [The filter example](examples/src/search/themes/index.tsx)
places a plain form beside two themed forms. Apply the roles to their common parent so the menu and the label next
to the native checkbox inherit them. Keep a visible label or supply the existing accessible name.

| Control | Optional local roles | Scope |
| --- | --- | --- |
| Search | `--bbr-input-bg`, `--bbr-input-text`, `--bbr-input-placeholder`, `--bbr-input-border`, `--bbr-input-border-focus` | Enabled field, search and clear icons, placeholder, idle and focused borders |
| Search | `--bbr-input-height-normal`, `--bbr-type-input`, `--bbr-input-radius`, `--bbr-input-duration` | Normal minimum height and font shorthand, radius of free corners, transition time subject to reduced motion |
| Dropdown | `--bbr-dropdown-bg`, `--bbr-dropdown-text`, `--bbr-dropdown-border`, `--bbr-input-placeholder` | Trigger, menu, options and placeholder. Set both background and text to derive hover, pressed and selection colors. Explicit accents and validation keep their border priority. Multiselect is separate. |
| Checkbox | `--bbr-checkbox-mark`, `--bbr-input-border`, `--bbr-text` | Tick, mixed dash, outline and caption on the standard checkbox. With both mark and border roles, the enabled outline uses the mark color on hover and for checked or mixed states. Explicit colors, validation, block, filled and borderless variants retain their own styling. |

Bulma forces grey text on the empty menu message. The local rule sets `-webkit-text-fill-color` on that message
outside forced colors, preserving the original class and allowing the system palette in high contrast mode.

Set `--bbr-focus-ring` for keyboard focus and check the mark against the container surface. The checkbox uses a
transparent fill. The field roles accept CSS colors, lengths, a font shorthand and a duration. Removing the theme
does not clear a selection, change the input mode or change the search callback.

### Local table themes

Set `narrow` on Table or `tableConfig.narrow` on ComplexTable to switch density. Both default to regular spacing.
Use a parent with `data-bbr-theme` and scope its variables to that attribute. Browsers without CSS style queries
keep the original styles. The [table example](examples/src/complexTable/themes/index.tsx) shows two independent themes.

| Part | Local variables | Behavior |
|---|---|---|
| Header | `--bbr-table-heading-min-height`, `--bbr-type-column` | Minimum cell height and font shorthand. The sort button covers the header cell when the height is set. |
| Records | `--bbr-table-row-min-height`, `--bbr-table-row-compact-min-height`, `--bbr-type-cell` | The active density sets the minimum height. Wrapped text and controls can increase it. |
| Selection | `--bbr-table-row-selected-bg`, `--bbr-table-row-selected-hover-bg`, `--bbr-checkbox-mark` | Apply both backgrounds for hoverable rows. A custom row must render `selectionCell` and apply `is-selected` when `selected` is true. |
| Surfaces | `--bbr-surface`, `--bbr-text`, `--bbr-text-muted`, `--bbr-border`, `--bbr-focus-ring` | Supply a contrasting set for the table, empty caption, selection bar and page controls. Check focus and check marks on selected and hovered rows. |

In ComplexTable, set `--bbr-surface` to enable the empty caption, selection bar and paginator overrides.
The row selection backgrounds and heights work independently. For very long words, set a minimum table width
and allow the surrounding element to scroll horizontally. The example uses 40px for headings and 51px or 36px for records. These values belong to the example.
The application owns the query, current page, sort order and selected IDs. Keep the table mounted when removing
the theme. Preserve keys across pages and discard stale responses before updating the rows or the announcement.

Use an empty `noItemsCaption` during the initial request and on failure. Show an Alert with a retry action for
the same query. Supply `noItemsCaption` for an empty source and `searchConfig.noItemsFoundBySearchCaption` with
`hasActiveSearch` for an empty filter result. For external filters, omit `onSearch` to avoid a second field.
Only accepted responses produce a [result announcement](#complextable-result-announcements).

## Server-side rendering

For Vite SSR, compile the styles from dependencies. Install Sass in the build environment and merge this setting
into the Vite config. Direct Node ESM execution needs a loader for SCSS. See the [migration guide](MIGRATION.md#1-install-and-build).

```ts
export default {
    ssr: { noExternal: ["@bodynarf/react.components"] }
};
```

The components render on the server. An overlay (Modal, ConfirmDialog, SidePanel, ImageViewer, Popover, Tooltip,
ContextMenu, FloatingPanel, FloatingWindow) renders nothing in the server markup and appears in the page after the mount.

## License

Released under the [MIT License](./LICENSE).

## Development

The setup of the repository, the checks and the rules of a change are described in `CONTRIBUTING.md` of the repository.

```bash
npm run test     # the tests, once
npm run build    # checks the package: ESLint, stylelint and a Sass compile of every style file, the tests; then builds
                 # into `dist/` the content of the published package: JavaScript, declarations, the styles, `package.json`
                 # with the generated `exports` map, `readme.md`, `COMPONENTS.md` and `changelog.md`; the previous build is removed first
npm run dev      # the build, then the `examples` application
npm run dryrun   # updates `COMPONENTS.md`, `changelog.md` and the token table of this readme, runs the build and
                 # packs `dist/` into an archive
npm run release  # the same, then a confirmation and `npm publish`
npm run format        # Prettier formats the JavaScript, TypeScript and JSON files of the repository
npm run format:check  # the same without writing: lists the files that are not formatted
```

The tests are of two kinds. The server markup of a component and the pure logic run in `node`; what goes on after the
render — the keys, the focus, the clicks, the calls of the handlers — runs in jsdom through Testing Library, in a file
that starts with `// @vitest-environment jsdom`.

`examples` is a Vite application that shows every component. It imports the library from `dist`,
so `npm run dev` at the root of the repository builds the library first.

### Formatting

The code is formatted by Prettier (`.prettierrc.json`: 140 columns, four spaces, no trailing commas). Configure the
editor to format a file on save; ESLint checks nothing that Prettier answers for (`eslint-config-prettier` turns
those rules off). The styles are checked by stylelint only and markdown is not formatted: both are listed in
`.prettierignore`.

`.editorconfig` sets the encoding, four spaces, the final newline and 140 columns for the editor. `.gitattributes`
keeps LF in the repository and leaves the line endings of the working tree to `core.autocrlf` of the machine.

The styles may not contain a color of their own: stylelint rejects a hex value and a color name outside of
`src/styles/tokens.scss` and `src/animations.scss`. Use a `--bbr-*` token.

### Types of React 19

The library is checked with the types of React 18 and of React 19:

```bash
npx tsc -p tsconfig.react19.json
```

`react19-types` is a local package (`react19-types/package.json`, a development dependency) that only depends on
`@types/react@19` and `@types/react-dom@19`. npm keeps them nested in its own folder: the project itself uses the
types of React 18, and `@types/react-dom@19` requires `@types/react@19`, so both cannot lie in one `node_modules`
level. The configuration maps `react` and `react-dom` to the nested types for this one check and emits nothing.

### ESLint rules

`npm run build` lints the sources, `eslint.config.js`, the own rules and `scripts/`. Three groups of rules cover what the
compiler does not see:

- The rules of the React compiler (`react-hooks/*`) reject the code that React cannot guarantee: a state updated from
  an effect, a ref read or written during the render, a mutation of the props or state. A value that follows from the
  props and the state is calculated in the render; what has to happen after a change goes to an event handler or to an
  effect that depends on that change.
- `@typescript-eslint/no-floating-promises`, `no-misused-promises` and `no-deprecated` read the types of the package.
  So do `restrict-template-expressions`, `restrict-plus-operands`, `no-unsafe-argument`, `require-await` and
  `no-implied-eval`, which gave no message when they were enabled.
  A promise that nobody has to wait for is marked with `void`. A component that still reads its own deprecated prop
  carries `// eslint-disable-next-line @typescript-eslint/no-deprecated -- <reason>` until the prop is removed.
- `import/no-cycle` and `import/export` keep the imports free of cycles. ESLint does not resolve the `@bbr/*` aliases,
  so a cycle through them is caught by a test of `npm test` (`src/importCycles.test.ts`). Inside the package a module
  imports from the file that declares the type or the component (`../types`, `@bbr/components/icon`), not from the
  `index` of its own folder.

### Own ESLint rules

The rules of `eslint-rules/` are checked with tests:

```bash
node --test "eslint-rules/tests/*.test.js"
```

A warning does not pass the build: `npm run build` runs ESLint with `--max-warnings 0`. The own rules leave no warning
in the sources — for example, the hooks of a component or of a hook stand in one block (`custom/hooks-grouped`), and
the members of a type stand in the order «the required, the optional, the functions» (`custom/optional-props-last`).
