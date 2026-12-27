import { fileURLToPath } from "node:url";

import { parse } from "postcss";
import { compile } from "sass";
import { expect, it } from "vitest";

const allowed = new Set([
    "background-color",
    "border-radius",
    "min-height",
    "color",
    "transition",
    "outline",
    "outline-offset",
    "box-shadow",
    "clip-path",
    "border-width"
]);

it.each(["expanded", "compressed"] as const)("keeps every opt-in Button rule behind a parent style query (%s)", (style) => {
    const css = parse(compile(fileURLToPath(new URL("./style.scss", import.meta.url)), { style }).css);
    const declarations = new Set<string>();

    css.walkRules((rule) => {
        let parent = rule.parent;
        while (parent?.type === "atrule" && parent.name !== "container") {
            parent = parent.parent;
        }
        if (parent?.type !== "atrule") {
            expect(rule.selector).not.toContain("data-bbr-theme");
            return;
        }

        expect(parent.params).toMatch(/^style\(--bbr-button-/);
        for (const selector of rule.selectors) {
            expect(selector).toMatch(/^\[data-bbr-theme\]\s+\.bbr-button\.button\b/);
        }
        rule.walkDecls((decl) => {
            expect(decl.important).not.toBe(true);
            expect(allowed.has(decl.prop), decl.prop).toBe(true);
            declarations.add(decl.prop + ":" + decl.value.replace(/\s+/g, " "));
        });
    });

    expect(declarations.has("min-height:var(--bbr-button-height-normal)")).toBe(true);
    expect(declarations.has("outline:2px solid var(--bbr-focus-ring)")).toBe(true);
});
