import { fileURLToPath } from "node:url";

import { parse } from "postcss";
import { compile } from "sass";
import { expect, it } from "vitest";

const cases = {
    stat: ["surface", "text", "text-muted", "type-metric", "type-label"],
    tag: ["tag-radius", "tag-neutral-bg", "tag-neutral-text", "tag-warning-bg", "tag-warning-text", "tag-success-bg", "tag-success-text"],
    dataList: ["text", "text-muted", "type-label"]
};

it.each(Object.entries(cases))("scopes %s styles to local role queries", (component, roles) => {
    const file = fileURLToPath(new URL("../../" + component + "/component/style.scss", import.meta.url));
    const css = parse(compile(file).css);
    const used = new Set<string>();
    css.walkRules((rule) => {
        const parent = rule.parent;
        if (parent?.type !== "atrule" || parent.name !== "container") {
            expect(rule.selector).not.toContain("data-bbr-theme");
            return;
        }
        expect(rule.selector).toMatch(/^\[data-bbr-theme\] /);
        rule.walkDecls((declaration) => {
            expect(declaration.important).not.toBe(true);
            if (declaration.prop === "transition") {
                expect(declaration.value).toBe("none");
                return;
            }
            const role = declaration.value.match(/^var\(--bbr-([a-z-]+)\)$/)?.[1];
            expect(role).toBeDefined();
            if (role) used.add(role);
        });
    });
    expect(used).toEqual(new Set(roles));
});
