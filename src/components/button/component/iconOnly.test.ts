import { fileURLToPath } from "node:url";

import { compile } from "sass";
import { expect, it } from "vitest";

it.each([
    ["button", "bbr-button"],
    ["toggleButton", "bbr-toggle-button"]
])("applies icon-only padding on the %s element itself", (component, className) => {
    const stylesheet = new URL(`../../${component}/component/style.scss`, import.meta.url);
    const css = compile(fileURLToPath(stylesheet)).css;

    expect(css).toContain(`.${className}.button.${className}--icon-only {\n  padding: var(--bbr-icon-button-padding);`);
});
