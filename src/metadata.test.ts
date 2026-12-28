// @vitest-environment node
import { expect, test } from "vitest";
import metadata from "../public/api-metadata.json";
import library from "../node_modules/@bodynarf/react.components/package.json";

const component = (name: string) => metadata.components.find((c) => c.name === name);

test("resolves the installed public declarations, aliases, compound parts and unions", () => {
    expect(metadata.version).toBe(library.version);
    expect(component("Color")?.path).toBe("/controls/color");
    expect(component("NumberInput")?.path).toBe("/controls/number");
    expect(component("ModalWrapper")?.parts?.Header?.properties?.length).toBeGreaterThan(0);
    expect(component("Tag")?.properties?.some((p) => "variants" in p && p.variants && p.variants.length > 1)).toBe(
        true
    );
    expect(component("Animations")?.classes).toContain("bbr-pulse");
});

test("keeps inheritance, constraints, event arguments, deprecations and explicit defaults", () => {
    const button = component("Button")?.properties;
    expect(button).toEqual(
        expect.arrayContaining([
            expect.objectContaining({ name: "className", source: "BaseElementProps" }),
            expect.objectContaining({ name: "autoFocus", default: "false" }),
            expect.objectContaining({ name: "style", values: expect.arrayContaining(["primary"]) }),
            expect.objectContaining({
                name: "caption",
                conditions: expect.arrayContaining([expect.stringMatching(/either/i)])
            }),
            expect.objectContaining({ name: "onClick", event: expect.stringContaining("MouseEvent") })
        ])
    );
    expect(button?.find((p) => p.name === "caption")).not.toHaveProperty("default");
    expect(component("Progress")?.properties).toContainEqual(
        expect.objectContaining({ name: "value", default: "0" })
    );
    expect(component("Accordion")?.properties).toContainEqual(
        expect.objectContaining({ deprecated: expect.stringContaining("Header") })
    );
});
