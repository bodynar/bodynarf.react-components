import { Fragment, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import AccordionHeader from "./components/header";
import { findHeaderContent } from "./utils";

const header = (text: string): ReactNode => <AccordionHeader>{text}</AccordionHeader>;

describe("findHeaderContent", () => {
    it("finds a direct child", () => {
        expect(findHeaderContent([header("Direct"), <p key="p">Text</p>], AccordionHeader)).toBe("Direct");
    });

    it("finds the header inside a condition", () => {
        expect(findHeaderContent([false, header("Conditional"), <p key="p">Text</p>], AccordionHeader)).toBe("Conditional");
    });

    it("finds the header inside a nested fragment", () => {
        const children = (
            <>
                <p>Text</p>
                <>
                    {header("Nested")}
                    <p>More</p>
                </>
            </>
        );

        expect(findHeaderContent(children, AccordionHeader)).toBe("Nested");
    });

    it("takes the first of two headers", () => {
        expect(findHeaderContent([header("First"), header("Second")], AccordionHeader)).toBe("First");
    });

    it.each([undefined, null, true, false, "Plain text", <p key="p">Text</p>])("returns nothing without a header (%s)", (children) => {
        expect(findHeaderContent(children, AccordionHeader)).toBeUndefined();
    });

    it("does not take the header of an element: a nested Accordion keeps its own", () => {
        const nested = <section key="s">{header("Nested accordion")}</section>;

        expect(findHeaderContent([nested, <p key="p">Text</p>], AccordionHeader)).toBeUndefined();
    });

    it("keeps an empty header: the content of the header that follows is not taken instead", () => {
        const empty = <AccordionHeader key="empty">{false}</AccordionHeader>;

        expect(findHeaderContent([empty, header("Second")], AccordionHeader)).toBe(false);
    });

    it("compares with the given type", () => {
        expect(findHeaderContent([header("Direct")], Fragment)).toBeUndefined();
    });
});
