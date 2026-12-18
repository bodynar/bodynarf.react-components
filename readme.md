# About
Small library with react components based on Bulma CSS framework&nbsp; <a href="https://bulma.io" title="Bulma css framework">
	<img
    	src="https://bulma.io/assets/images/made-with-bulma.png"
    	alt="Made with Bulma"
    	width="128"
    	height="24"/>
</a>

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

*(Optional)* To use **Icon** component - install [Bootstrap Icons](https://icons.getbootstrap.com/) and make sure you imported these styles in parent container

## Installation
```bash
npm install @bodynarf/react.components @bodynarf/utils
```

The package is published as compiled JavaScript, TypeScript declarations and `.scss` sources; there is no prebuilt CSS bundle.

## Demo
Demo of using all components can be found on https://bodynar.github.io/bodynarf.react-components/ (or open latest build in github repository)

## Components
The full catalog of components, CSS utilities and hooks lives in [COMPONENTS.md](./COMPONENTS.md).
The changes of every version are listed in [changelog.md](./changelog.md), which is built from `changelog.json` by `node scripts/generate-changelog-md.mjs`.

## Description
Mostly all components have root css class with `bbr-` prefix. BBR - Bodynarf Bulma React

## Import recommendations

Prefer importing components directly from their folder rather than from the package barrel file.
Direct imports avoid pulling the entire library into the bundle and give bundlers (Vite, webpack, etc.) a clear tree-shaking boundary.
The package has an `exports` map: every folder with an `index` module is a public entry.

**Bad** — barrel import:
```ts
import { AutoComplete } from "@bodynarf/react.components";
```

**Good** — direct import:
```ts
import AutoComplete from "@bodynarf/react.components/components/primitives/autoComplete";
```

The other public entries are `@bodynarf/react.components/types`, `@bodynarf/react.components/hooks` and `@bodynarf/react.components/utils`.
A file inside a folder (`…/components/button/component`) is internal: such an import works today, but no version guarantees it.

For **types only**, barrel imports are acceptable since they are erased at compile time and have no runtime cost:
```ts
import type { AutoCompleteItem, AutoCompleteProps } from "@bodynarf/react.components";
```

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

The animation classes (`.bbr-pulse`, `.bbr-fade-in` and the other `.bbr-*` ones, `.bbr-border-beam`) are a separate file
that no component imports. Include it when they are used:
```ts
import "@bodynarf/react.components/animations.scss";
```

## Server-side rendering

The components render on the server. An overlay (Modal, ConfirmDialog, SidePanel, ImageViewer, Popover, Tooltip,
ContextMenu, FloatingPanel, FloatingWindow) renders nothing in the server markup and appears in the page after the mount.

## License

Released under the [MIT License](./LICENSE).

## Development

```bash
npm run test     # the tests, once
npm run build    # checks the package: ESLint, stylelint and a Sass compile of every style file, the tests; then builds
                 # into `dist/` the content of the published package: JavaScript, declarations, the styles, `package.json`
                 # with the generated `exports` map, `readme.md` and `changelog.md`; the previous build is removed first
npm run dev      # the build, then the `examples` application
npm run dryrun   # updates `COMPONENTS.md` and `changelog.md`, runs the build and packs `dist/` into an archive
npm run release  # the same, then a confirmation and `npm publish`
npm run format        # Prettier formats the JavaScript, TypeScript and JSON files of the repository
npm run format:check  # the same without writing: lists the files that are not formatted
```

`examples` is a Vite application that shows every component. It imports the library from `dist`,
so `npm run dev` at the root of the repository builds the library first.

### Formatting

The code is formatted by Prettier (`.prettierrc.json`: 140 columns, four spaces, no trailing commas). Configure the
editor to format a file on save; ESLint checks nothing that Prettier answers for (`eslint-config-prettier` turns
those rules off). The styles are checked by stylelint only and markdown is not formatted: both are listed in
`.prettierignore`.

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
