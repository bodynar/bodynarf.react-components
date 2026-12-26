import { fileURLToPath } from "node:url";

import { renderToString } from "react-dom/server";
import { compile } from "sass";
import { describe, expect, it } from "vitest";

import { type ValidationState, ValidationStatus } from "@bbr/types";

import Switch from "./index";

const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["This field is required"] };

describe("Switch (server render)", () => {
    it("with a validation message: the message is the sibling after the label of the switch", () => {
        const html = renderToString(<Switch label={{ caption: "On" }} validationState={INVALID} />);

        expect(html).toMatch(
            /<input [^>]*class="switch bbr-switch[^"]*"[^>]*><label [^>]*>On<\/label><p id="[^"]*" class="help bbr-hint is-danger">This field is required<\/p><\/div>$/
        );
    });

    it("with a form label and a hint: the hint stays next to the switch, under the label of the field", () => {
        const html = renderToString(<Switch isFormLabel label={{ caption: "On" }} hint={{ content: "Turning on takes a minute" }} />);

        expect(html).toMatch(
            /<label [^>]*class="label"[^>]*>On<\/label><input [^>]*><label [^>]*><\/label><p id="[^"]*" class="bbr-hint help">Turning on takes a minute<\/p><\/div>$/
        );
    });
});

describe("Switch styles", () => {
    it("place a hint or a message under the switch: the box is not inline-level", () => {
        const css = compile(fileURLToPath(new URL("./style.scss", import.meta.url))).css;

        expect(css).toMatch(/\.switch\[type=checkbox\]\.bbr-switch ~ \.bbr-hint \{[^}]*display: flex;/);
    });
});
