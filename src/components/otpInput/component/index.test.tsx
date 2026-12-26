import { fileURLToPath } from "node:url";

import { renderToString } from "react-dom/server";
import { compile } from "sass";
import { describe, expect, it } from "vitest";

import { type ValidationState, ValidationStatus } from "@bbr/types";

import OtpInput from "./index";

const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["The code has expired"] };

describe("OtpInput (server render)", () => {
    it("with a validation message: the message is the sibling after the cells", () => {
        const html = renderToString(<OtpInput label="Code" defaultValue="482913" validationState={INVALID} />);

        expect(html).toMatch(
            /^<div class="bbr-field bbr-input field"><label [^>]*class="label"[^>]*>Code<\/label><div [^>]*role="group"[^>]*class="bbr-otp-input bbr-otp[^"]*"[^>]*>.*<\/div><p id="[^"]*" class="help bbr-hint is-danger">The code has expired<\/p><\/div>$/
        );
    });

    it("without a label but with a hint: the field wrapper appears and the hint is the sibling after the cells", () => {
        const html = renderToString(<OtpInput defaultValue="1234" hint={{ content: "Four digits" }} />);

        expect(html).toMatch(
            /^<div class="bbr-field bbr-input field"><div [^>]*role="group"[^>]*>.*<\/div><p id="[^"]*" class="bbr-hint help">Four digits<\/p><\/div>$/
        );
    });
});

describe("OtpInput styles", () => {
    it("place a hint or a message under the cells: the box is not inline-level", () => {
        const css = compile(fileURLToPath(new URL("./style.scss", import.meta.url))).css;

        expect(css).toMatch(/\.bbr-otp-input ~ \.bbr-hint \{[^}]*display: flex;/);
    });
});
