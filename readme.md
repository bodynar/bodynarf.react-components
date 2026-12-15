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
- [Sass](https://sass-lang.com/): every component imports its own `.scss` file and the bundler of the application compiles it.
  `sass` is a peer dependency of the package, install it in the project (`npm install --save-dev sass`) and let the bundler
  process `.scss` files from `node_modules` (Vite does it by default). No Sass load paths or shared variables file are needed
- A browser with `color-mix()` and `:has()` support: Chrome 111, Firefox 121, Safari 16.2 or newer.
  The animated border beam (`.bbr-border-beam`) needs `@property` as well: Firefox 128 and Safari 16.4 or newer,
  in the older versions the beam does not move

*(Optional)* To use **Icon** component - install [Bootstrap Icons](https://icons.getbootstrap.com/) and make sure you imported these styles in parent container

## Installation
```bash
npm install @bodynarf/react.components
```

The package is published as compiled JavaScript, TypeScript declarations and `.scss` sources; there is no prebuilt CSS bundle.

## Demo
Demo of using all components can be found on https://bodynar.github.io/bodynarf.react-components/ (or open latest build in github repository)

`npm run demo:publish` builds `examples` and publishes the result to the demo; `npm run demo:build` only builds it into a temporary folder.

## Components
The full catalog of components, CSS utilities and hooks lives in [COMPONENTS.md](./COMPONENTS.md).
The changes of every version are listed in [changelog.md](./changelog.md).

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

Nothing has to be imported by hand: each component brings its own styles.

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

## Development

```bash
npm run lint            # ESLint over the sources
npm run lint:scss       # stylelint over the styles
npm run validate:scss   # stylelint and a Sass compile of every style file
npm run build           # compiles into `dist/`: JavaScript, declarations and the `.scss` files; the previous build is removed first
npm run build_transfer  # the same plus the package files and the generated `exports` map: the content of the published package
npm run release         # lint, styles and build_transfer, then the file list of the package and a confirmation before `npm publish`
npm run test:rules      # tests of the custom ESLint rules from `eslint-rules`
```

`examples` is a Vite application that shows every component. It imports the library from `dist`,
so `npm run dev` at the root of the repository builds the library first.
