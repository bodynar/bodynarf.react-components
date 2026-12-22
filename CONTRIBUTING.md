# Contributing

`@bodynarf/react.components` is a library of React components built on the classes of Bulma. ESLint, stylelint, the
tests and the TypeScript build are run by `npm run build`, the format by `npm run format:check`. This file is about what
the tools can not check: how to set the repository up, what a change has to come with, and how a new component, hook or
util is added.

## Setup

```bash
npm ci                     # the library
npm ci --prefix examples   # the demo application
npm run dev                # builds the library into `dist/` and starts the application
```

The application imports the library from `dist/`, so it shows the result of the last build: run `npm run build` before
looking at a change in it.

## Checks before a pull request

| Command | What it checks |
|---|---|
| `npm run build` | ESLint (the sources, the configuration, the own rules, the scripts; a warning does not pass the build — `--max-warnings 0`), stylelint, a Sass compile of every style file, the tests, and the build of the package into `dist/` |
| `npm test` | the tests: `src/**/*.test.{ts,tsx}` |
| `npm run format:check` | Prettier: 140 columns, four spaces, no trailing commas |
| `npx tsc -p tsconfig.react19.json` | the sources with the types of React 19 |
| `node --test "eslint-rules/tests/*.test.js"` | the own ESLint rules, when one of them is changed |

GitHub Actions runs these commands on Linux on every push and pull request, with the types of the tests
(`npx tsc --noEmit -p tsconfig.test.json`) and `npm pack --dry-run` in `dist/` (`.github/workflows/ci.yml`).
The main job tests the React 18 runtime from the lockfile. A separate job runs the same suite with React 19.
Run `npm run dryrun` to build the archive and check its public imports, declarations, client styles and Vite SSR.
The consumer uses the workspace peer dependencies. An unattended release requires an explicit
`BBR_CONFIRM_PUBLISH=yes` in the publishing job. Keep it unset during verification.

A pull request passes these checks, has tests for the behaviour it adds or fixes, and has an entry in `changelog.json`.
The details of the checks — the React 19 types, the groups of the ESLint rules, the own rules — are in the readme,
«Development».

## Rules of the code

- **Imports.** Inside the package the modules are imported through the aliases `@bbr/components`, `@bbr/hooks`,
  `@bbr/utils` and `@bbr/types`, from the file that declares the component or the type, not from the `index` of its own
  folder. Types alone are imported with `import type`. A cycle of imports does not pass the lint.
- **Hooks.** The hook calls of a component make one block at the top of it. A ref is not read or written during the
  render, a state is not set from an effect, the props and the state are not mutated.
- **Indexes.** The compiler takes an element read by an index as possibly `undefined` (`noUncheckedIndexedAccess`):
  `items[index]` is checked, or the element is read through `find`, `at` or a loop. `!` stays only where a check right
  above already proves that the list is not empty.
- **Comments.** A comment in the code says why it is written this way. The JSDoc of a prop says what the prop does and in
  which configuration it works, with `@default`.
- **Declaration.** When the props of a component are an intersection (`export type TableProps = BaseElementProps & …`),
  the constant of the component is written with its type:
  `const Table: ForwardRefExoticComponent<TableProps & RefAttributes<HTMLTableElement>> =
  forwardRef<HTMLTableElement, TableProps>(…)`. The same for a field made by `createFieldRouter`. Without the annotation
  the declaration of the package expands the intersection, and the editor does not show the JSDoc of the props.
- **Styles.** A color is a `var(--bbr-*)` token or a `color-mix()` of tokens: stylelint rejects a hex value and a color
  name outside `src/styles/tokens.scss` and `src/animations.scss`. No `!important` — a rule that has to win gets a more
  precise selector.
- **Errors.** A wrong combination of props is reported by `warnInDevelopment`: the message starts with the name of the
  component (`[Button] No content provided: set caption or icon`) and is written in development only. An exception is
  thrown only by a part or a hook that is used outside its provider, for example `FloatingWindow.Header` outside
  `<FloatingWindow />`.
- **Deprecation.** A prop is not removed inside a major version: it gets `@deprecated` in its JSDoc with the replacement,
  the version in which the deprecation appeared and the version of the removal, for example
  `@deprecated [Will be removed in v3.0] Since v1.16 — use \`style\` instead.` The tag is removed together with the prop.
  A component that still reads its own deprecated prop carries
  `// eslint-disable-next-line @typescript-eslint/no-deprecated -- <reason>` until then.

## Changelog, catalog and token table

- `changelog.json` is the source of `changelog.md`, `COMPONENTS.json` is the source of the component blocks of
  `COMPONENTS.md`, `src/styles/tokens.scss` is the source of the token table of `readme.md`. The three are generated —
  `node scripts/generate-changelog-md.mjs`, `node scripts/generate-components-md.mjs`,
  `node scripts/generate-readme-tokens.mjs` — and are not edited inside the generated blocks. `npm run dryrun` runs the
  three generators before the build.
- A change gets an entry in `changelog.json` under the version being prepared: `component`, `type` and `description`.
  The types are the `types` of the same file — the reference, printed as the legend of `changelog.md`: `add` is what did
  not exist before, `update` is what existed and worked as intended and is changed on purpose, `remove` is what is gone,
  `fix` is what did not do what it was meant to do. An entry with several changes takes the type of its main one. A
  breaking change also has `breaking: true` and `breakingDescription`: the reason on the first line, then a `BEFORE:`
  line and an `AFTER:` line.
- A component gets a record in `COMPONENTS.json`: the group, `name` equal to the export of the package root,
  `description`, `since` with the release line (`"2.0"`) — the mark «new in» is printed while that release is the current
  one — and `exportName` when the export is named differently (`Modal` is exported as `ModalWrapper`). A deprecated prop
  is listed in `deprecated`: `{ "prop": "color", "use": "style", "since": "1.16", "removedIn": "3.0" }` — the replacement,
  the version the deprecation appeared in and the version of the removal, the same two versions as the `@deprecated` tag.
- Hooks and utils are listed in the hand-written sections «Hooks» and «Utils» of `COMPONENTS.md`.

## Adding a component

1. **Folder.** `src/components/<name>/` in camelCase:

   ```text
   component/index.tsx        the component
   component/style.scss       its styles
   component/index.test.tsx   its tests
   types.ts                   the props and the types of the component
   components/<part>/         the parts of a compound component
   utils.ts                   the logic that can be checked without React
   index.ts                   the public entry: the default export, the types, the parts
   ```

   The component is exported from `src/components/index.ts` with
   `export { default as <Name> } from "./<name>"; export * from "./<name>";`.

2. **Props.** They are composed from the base types and the enums of `@bbr/types` (`BaseElementProps`, `SizableElement`,
   `StylableElement`, `DisableableElement`, `ElementWithIcon`, `ElementSize`, `ElementPosition`): the same thing has the
   same name and the same values in every component. Required members come before the optional ones, functions last.
   Configurations that exclude each other are a union type, so a combination that is not supported does not compile.
   A prop is added when it has a visible effect in the component.
3. **Form fields.** A field is built on `BaseInputElementProps`: it takes `id`, `name`, `required`, `placeholder`,
   `loading`, `validationState` and `hint`, works in the controlled (`value`) and the uncontrolled (`defaultValue`) mode
   through `useControllableState`, reports the new value in `onValueChange` and gives its `<input>` through `ref`. The
   label is a `LabelConfiguration` object (`{ caption, horizontal }`), not a string. The layouts with and without the
   label are made by `createFieldRouter` (one body for both layouts) or by `createLabelRouter` (a component per layout),
   not by hand.
4. **Accessibility.** A control without a text of its own is named: `ariaLabel`, or a caption prop of a part
   (`closeLabel`, `toggleLabel`). An element that works like a button is a `<button>` or gets the role, the Tab stop and
   the keys from `getClickableElementProps`. An overlay is built on `useOverlay`. The keyboard follows the WAI-ARIA
   patterns; a list of items is navigated with `useKeyboardNavigation`.
5. **Styles.** The root class is `bbr-<name>`, an element is `bbr-<name>__<element>`, a modifier is
   `bbr-<name>--<modifier>`. The component imports `../../../styles/tokens.scss` and its `style.scss`. A value that an
   application may change is a CSS variable `--bbr-<name>-*` with a fallback.
6. **Tests.** A component is checked on two levels. The server markup (`renderToString`, `component/index.test.tsx`)
   shows the attributes, the classes and the ARIA of the result for the props that matter. What goes on after the
   render — the keys, the focus, the clicks, the reports of the handlers — is locked by an interaction test,
   `component/index.interaction.test.tsx`: it runs in jsdom with Testing Library and `userEvent`, and starts with the
   line `// @vitest-environment jsdom`. The logic that can be separated goes to `utils.ts` with a test of its own.
7. **Around the component.** A record in `COMPONENTS.json`, an entry in `changelog.json` and a page in the examples.

## Adding a hook

- A hook of general use is `src/hooks/use<Name>.ts` with a named export and a line in `src/hooks/index.ts`. A hook that
  serves one component alone stays in the folder of that component (`component/useAutoComplete.ts`).
- The JSDoc says what the hook returns, describes every parameter and ends with an `@example`.
- The handlers the hook returns keep the same identity between renders (`useCallback`): a consumer puts them into the
  dependencies of its effects.
- A hook is checked through `renderHook` in `src/hooks/<name>.interaction.test.ts`: jsdom and Testing Library, with
  the environment line `// @vitest-environment jsdom` as in a component interaction test, as in
  `src/hooks/useLocalStorage.interaction.test.ts`. A hook that needs no DOM at all may run on a small copy of the hook
  order of React instead, as in `src/hooks/useFocus.test.ts`.
- A line in the «Hooks» section of `COMPONENTS.md` and an entry in `changelog.json`.

## Adding a util or a type

- A util is `src/utils/<name>.ts`: pure functions with a JSDoc (`@param`, `@returns`) and a test
  `src/utils/<name>.test.ts`, exported from `src/utils/index.ts`.
- A shared type or an enum is `src/types/<name>.ts` (the base types in `base/`, the enums in `enums/`), exported from
  `src/types/index.ts`. The types of one component stay in its `types.ts`.
- A line in the «Utils» section of `COMPONENTS.md` and an entry in `changelog.json`.

## Examples

`examples/` is a Vite application with a page per component: `examples/src/<id>/index.tsx` with a default export. The
page is registered in `PAGES` of `examples/src/App.tsx`:

```tsx
page("slider", "Slider", "Inputs", () => import("./slider")),
```

- The list follows the groups and the order of `COMPONENTS.json`; the hooks make a group of their own.
- A component is imported by its default export from its path in the package
  (`@bodynarf/react.components/components/primitives/switch`), the enums and the types from the root of the package.
- One demo is one `box` block with a `subtitle` (`Basic`, `Sizes`, `Configuration`, `Colors`). A demo that needs a
  state keeps it in the page and shows the result of the change next to the component; a behaviour of the component
  itself is a prop of the component, not a code of the page.
- The pages are loaded on demand (`React.lazy`), each one inside its own error boundary, so an error in one page does
  not bring the application down.
