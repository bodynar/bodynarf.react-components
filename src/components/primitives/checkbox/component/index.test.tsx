import { fileURLToPath } from "node:url";

import { renderToString } from "react-dom/server";
import { compile } from "sass";
import { describe, expect, it } from "vitest";

import { type ValidationState, ValidationStatus } from "@bbr/types";

import CheckBox from "./index";

const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["This field is required"] };

describe("CheckBox (server render)", () => {
    it("with a caption: the label follows the input and is bound to it", () => {
        const html = renderToString(<CheckBox label={{ caption: "I agree" }} defaultValue />);

        expect(html).toMatch(
            /^<div class="bbr-field bbr-input field mr-2"><input [^>]*id="([^"]+)"[^>]*class="m-check-radio"[^>]*><label [^>]*for="\1"[^>]*>I agree<\/label><\/div>$/
        );
    });

    it("without a caption: the label after the input is empty", () => {
        const html = renderToString(<CheckBox title="Select the row" />);

        expect(html).toMatch(/^<div class="bbr-field bbr-input field"><input [^>]*><label [^>]*class="is-empty"[^>]*><\/label><\/div>$/);
    });

    it("with a validation message: the message is the sibling after the label of the box", () => {
        const html = renderToString(<CheckBox label={{ caption: "Valid" }} validationState={INVALID} />);

        expect(html).toMatch(
            /<input [^>]*class="m-check-radio is-danger"[^>]*><label [^>]*>Valid<\/label><p id="[^"]*" class="help bbr-hint is-danger">This field is required<\/p><\/div>$/
        );
    });

    it("with a form label and a hint: the hint stays under the box, next to the label of the field", () => {
        const html = renderToString(<CheckBox isFormLabel label={{ caption: "On" }} hint={{ content: "It can be withdrawn" }} />);

        expect(html).toMatch(
            /<label [^>]*class="label"[^>]*>On<\/label><input [^>]*><label [^>]*><\/label><p id="[^"]*" class="bbr-hint help">It can be withdrawn<\/p><\/div>$/
        );
    });
});

type Rule = {
    /** Selector of the rule */
    selector: string;

    /** Declarations of the rule */
    declarations: string;
};

/** Rules of the styles in the order of the file */
const rules: Array<Rule> = Array.from(
    compile(fileURLToPath(new URL("./style.scss", import.meta.url)), { style: "expanded" }).css.matchAll(/([^{}]+)\{([^{}]*)\}/g),
    ([, selector = "", declarations = ""]) => ({ selector: selector.trim(), declarations })
);

const root = ".m-check-radio[type=checkbox]";

const selectorsWith = (variable: string): Array<string> =>
    rules.filter(({ declarations }) => declarations.includes(`${variable}:`)).map(({ selector }) => selector);

const placeOf = (selector: string): number => rules.findIndex((rule) => rule.selector === selector);

describe("CheckBox styles", () => {
    it("set the size and the border of the box on the label, which draws them", () => {
        // The label is a sibling of the input: a variable set on the input does not reach it
        const selectors = [...selectorsWith("--bbr-checkbox-size"), ...selectorsWith("--bbr-checkbox-border")];

        expect(selectors).toContain(`${root} + label`);
        for (const selector of selectors) {
            expect(selector).toMatch(/ label$/);
        }
    });

    it("change the size of the box together with the size of the label", () => {
        const sizes: Record<string, string> = { "is-small": "1rem", "is-medium": "1.5rem", "is-large": "1.75rem" };

        for (const [size, value] of Object.entries(sizes)) {
            expect(rules[placeOf(`${root}.${size} + label`)]?.declarations).toContain(`--bbr-checkbox-size: ${value};`);
        }
    });

    it("keep the empty label without padding: its rule stands after the sizes", () => {
        // The rules have the same weight, so the last one sets the padding
        const emptyLabel = placeOf(`${root} + label.is-empty`);

        expect(emptyLabel).toBeGreaterThan(-1);
        expect(rules[emptyLabel]?.declarations).toContain("padding: 0;");

        for (const size of ["is-small", "is-medium", "is-large"]) {
            expect(placeOf(`${root}.${size} + label`)).toBeLessThan(emptyLabel);
        }
    });

    it("give the left of the box a unit: a bare zero is not a length inside `calc()`", () => {
        // Without it the left of the checkmark turns into `auto`, and the checkmark leaves the box
        const offsets = rules.flatMap(({ declarations }) =>
            [...declarations.matchAll(/--bbr-checkbox-offset: ([^;]+);/g)].map(([, value]) => value)
        );

        expect(offsets).toContain("0px");
        for (const offset of offsets) {
            expect(offset).toMatch(/^-?[\d.]+(rem|px|em|%)$/);
        }
    });

    it("keep the checkmark in the middle of the box in every size", () => {
        // Turned by 45 degrees, the middle of the checkmark lies `0.354 * (width - border)` under the middle
        // of its element, so the element is lifted by as much
        const declarations = rules[placeOf(`${root} + label::after`)]?.declarations ?? "";
        const value = (property: string): string => declarations.match(new RegExp(`\\n\\s*${property}: ([^;]+);`))?.[1] ?? "";
        const factors = (declaration: string): Array<number> => declaration.match(/[\d.]+/g)?.map(Number) ?? [];

        // A number that is not found counts as zero and fails the comparisons below
        const [left = 0] = factors(value("left"));
        const [width = 0] = factors(value("width"));
        const [, liftOfSize = 0, liftOfBorder = 0] = factors(value("top"));

        expect(left + width / 2).toBeCloseTo(0.5, 10);
        expect(liftOfSize).toBeCloseTo(0.354 * width, 3);
        expect(liftOfBorder).toBeCloseTo(0.354, 3);
    });

    it("place a hint or a message under the box, as under any other field", () => {
        // The label is an inline box, and its margin under it would part it from the hint
        const css = compile(fileURLToPath(new URL("./style.scss", import.meta.url))).css;

        expect(css).toMatch(/\.m-check-radio\[type=checkbox\] ~ \.bbr-hint \{[^}]*display: flex;/);
        expect(css).toMatch(/\.m-check-radio\[type=checkbox\] \+ label:has\(~ \.bbr-hint\) \{[^}]*margin-bottom: 0;/);

        // Both rules set the margin of the label and have the same weight: the later one wins
        expect(placeOf(`${root} + label`)).toBeLessThan(placeOf(`${root} + label:has(~ .bbr-hint)`));
    });
});
