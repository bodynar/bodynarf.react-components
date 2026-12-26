import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { ToggleButtonGroupItem, ToggleButtonGroupMultipleProps, ToggleButtonGroupSingleProps } from "../types";
import ToggleButtonGroup from "./index";

const items: ToggleButtonGroupItem[] = [
    { value: "left", caption: "Left" },
    { value: "right", caption: "Right" }
];

type RenderProps = Omit<ToggleButtonGroupSingleProps, "items"> | Omit<ToggleButtonGroupMultipleProps, "items">;

const render = (props: RenderProps) => renderToString(<ToggleButtonGroup {...props} items={items} />);

describe("ToggleButtonGroup (server render)", () => {
    it("single mode: a radiogroup of radio buttons reported with aria-checked", () => {
        const html = render({ mode: "single", value: "right" });

        expect(html).toContain('role="radiogroup"');
        expect(html).not.toContain("aria-pressed");

        const checked = Array.from(html.matchAll(/aria-checked="(true|false)"/g), ([, value]) => value as string);

        expect(checked).toEqual(["false", "true"]);
        expect(html.match(/role="radio"/g)).toHaveLength(2);
    });

    it("multiple mode: a group of buttons reported with aria-pressed", () => {
        const html = render({ mode: "multiple", defaultValue: ["left"] });

        expect(html).toContain('role="group"');
        expect(html).not.toContain("radiogroup");
        expect(html).not.toContain("aria-checked");

        const pressed = Array.from(html.matchAll(/aria-pressed="(true|false)"/g), ([, value]) => value as string);

        expect(pressed).toEqual(["true", "false"]);
        expect(html).not.toContain('role="radio"');
    });

    it("single mode without a value: no button is selected", () => {
        const html = render({ mode: "single" });

        expect(html.match(/aria-checked="true"/g)).toBeNull();
    });

    it("names the group with ariaLabel", () => {
        expect(render({ mode: "single", ariaLabel: "Text alignment" })).toContain('aria-label="Text alignment"');
    });

    it("is a single Tab stop: the selected button in single mode", () => {
        const html = render({ mode: "single", value: "right" });

        expect(html.match(/tabindex="0"/g)).toHaveLength(1);
        expect(html).toMatch(/tabindex="0"[^>]*>(?:<[^>]*>)*Right/);
    });
});
