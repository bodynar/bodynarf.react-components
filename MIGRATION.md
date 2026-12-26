# Moving from 1.16.2 to 2.0.0

Stay on `^1.16.2` while preparing the upgrade. Keep the application lockfile and a screenshot of a representative form and list. A numeric gap can change the layout without a TypeScript error.

Use the [full list of 53 breaking changes](changelog.md#breaking-changes) to check the components your application imports. The steps below cover the shared changes.

## 1. Install and build

After publication, install the new major explicitly. For local verification, replace `@bodynarf/react.components@2.0.0` with the path to the archive built by `npm run dryrun`.

```sh
npm install @bodynarf/react.components@2.0.0 @bodynarf/utils bulma bootstrap-icons
npm install -D sass
```

Keep React and React DOM on matching versions, 18.1 or later. Load `bulma/css/bulma.min.css` and `bootstrap-icons/font/bootstrap-icons.css` before the components. Remove imports of the library's compiled CSS. The bundler must compile SCSS from dependencies. Check the [browser and build requirements](readme.md#requirements).

Prefer named imports from the package or a documented entry such as `@bodynarf/react.components/components/button`. Replace deep imports outside the exports map.

The packaged declarations support TypeScript's `moduleResolution: "bundler"` with `module: "ESNext"` and the matching `NodeNext` pair. Direct Node ESM imports still require an SCSS loader. For server rendering, configure Vite to process the library and its styles. Merge this setting into the existing Vite configuration.

```ts
export default {
    ssr: { noExternal: ["@bodynarf/react.components"] }
};
```

The toolbar and profile examples below were verified against the package archive with Vite 6.4.6 and automatic JSX transformation.

## 2. Migrate layout and styles

### Previous layout on 1.16.2

```tsx
import { Stack } from "@bodynarf/react.components";

export const Toolbar = () => (
    <Stack direction="row" gap={8} wrap="nowrap" align="flex-start">
        <span>One</span>
        <span>Two</span>
    </Stack>
);
```

### Equivalent layout on 2.0.0

```tsx
import { Group } from "@bodynarf/react.components";

export const Toolbar = () => (
    <Group gap="8px" wrap="nowrap" align="flex-start">
        <span>One</span>
        <span>Two</span>
    </Group>
);
```

- Replace `HStack` and horizontal `Stack` with `Group`. Use `Stack` for `VStack` and vertical stacks. Remove `direction` and check wrapping explicitly.
- Use `gap="8px"` to preserve eight pixels. In the new layout components `gap={8}` means eight rem. The default gap also changed from eight pixels to one rem.
- Review selectors using `.bbr-stack--row`, `.bbr-stack--column`, `.control.bbr-input` or direct children of fields. Prefer a class owned by the application. Horizontal layout containers stay mounted as the label changes.
- Replace Sass variable overrides with [CSS tokens](readme.md). Test focus rings, overlays, icons and spacing at mobile and desktop widths.

## 3. Check fields and submissions

Use `defaultValue` for a local edit. To control a field, update the value from its change callback.

```tsx
import { useState } from "react";
import { Text } from "@bodynarf/react.components";

export function Profile() {
    const [name, setName] = useState("");
    return <Text name="name" label={{ caption: "Name" }} value={name} onValueChange={setName} />;
}
```

- After a field using `useControllableState` receives a value, setting it to `undefined` clears it. For `DateInput` and `Dropdown`, omit the prop entirely to keep a local value.
- Assign explicit form names. Check `new FormData(form)` with empty, filled and disabled fields. Read repeated Multiselect identifiers with `getAll(name)`. Expect `-start` and `-end` on range names. Remove duplicate hidden inputs added by the application.
- Check the [Dropdown form values](readme.md#dropdown-form-values) before enabling search. Use the selected object for an identifier.
- Keep `Rating.max` between 1 and 1000 stars. For larger scales, convert the score to a smaller range and map `onChange` back to your scale. For example, divide a score out of 10,000 by 1,000 for a ten-star rating. Use `allowHalf` for half steps.
- Check keyboard selection during slow autocomplete queries. Verify that a rejected date edit restores the parent's date on blur.
- Prefer `style` over the deprecated `color`, `light` over `lightColor`, and `Accordion.Header` over `caption`. Existing aliases remain available in 2.0.

## 4. Check hooks and asynchronous work

Convert `useComponentOutsideClick` to an options object. Convert `useDebounceHandler` delays from seconds to milliseconds. Review cleanup functions passed to `useMount` and move cleanup to `useMountWithUnsubscribe`.

Spread `tableProps` on `ComplexTable` to keep selection across pages. Pass the supplied signal to the transport and check it immediately before writing rows. The hook cannot undo writes already made by an application callback.

```ts
loadPage: async (params) => {
    const result = await api.getItems(params);
    params.signal?.throwIfAborted();
    setItems(result.items);
    return result.total;
}
```

Return a non-negative safe integer total. Supply a positive integer page size. Handle `error` or `onError` when the total is invalid or the last page disappears twice in a row.

## 5. Verify the application

Run the application's type checks, tests and production build. Compare the toolbar with the 1.16.2 baseline, inspect the submitted data and test fast page changes on a slow connection. To roll back, restore the previous application code, manifest and lockfile together, then run `npm ci`.
