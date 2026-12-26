import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Accordion from "./index";
import AccordionHeader from "../components/header";

type RenderProps = React.ComponentProps<typeof Accordion>;

const render = (children: React.ReactNode, props: Omit<RenderProps, "children"> = {}) =>
    renderToString(<Accordion {...props}>{children}</Accordion>);

const header = (
    <AccordionHeader>
        <span>Header</span>
    </AccordionHeader>
);

describe("Accordion (server render)", () => {
    it("is collapsed by default: the panel is inert", () => {
        const html = render(
            <>
                {header}
                <p>Body</p>
            </>
        );

        expect(html).toContain('aria-expanded="false"');
        expect(html).toContain("inert");
        expect(html).toContain('style="max-height:0px"');
    });

    it("is expanded from the start with defaultExpanded", () => {
        const html = render(
            <>
                {header}
                <p>Body</p>
            </>,
            { defaultExpanded: true }
        );

        expect(html).toContain('aria-expanded="true"');
        expect(html).not.toContain("inert");
        expect(html).not.toContain("max-height");
    });

    it("follows expanded over defaultExpanded", () => {
        const html = render(
            <>
                {header}
                <p>Body</p>
            </>,
            { defaultExpanded: true, expanded: false }
        );

        expect(html).toContain('aria-expanded="false"');
        expect(html).toContain("inert");
    });

    it("follows expanded when it is set to true", () => {
        const html = render(
            <>
                {header}
                <p>Body</p>
            </>,
            { expanded: true }
        );

        expect(html).toContain('aria-expanded="true"');
        expect(html).not.toContain("inert");
        expect(html).not.toContain("max-height");
    });

    it("finds the header inside a condition and a nested fragment, and not inside another element", () => {
        const isShown = true as boolean;

        const html = render(
            <>
                {isShown ? (
                    <>
                        {null}
                        <AccordionHeader>
                            <b>Custom header</b>
                        </AccordionHeader>
                    </>
                ) : null}
                <Accordion>
                    <AccordionHeader>
                        <i>Inner header</i>
                    </AccordionHeader>
                </Accordion>
                <p>Body</p>
            </>
        );

        expect(html).toContain("<b>Custom header</b>");
        expect(html.match(/aria-expanded=/g)).toHaveLength(2);
        expect(html.indexOf("<b>Custom header</b>")).toBeLessThan(html.indexOf("<i>Inner header</i>"));
    });

    it("does not take the header that sits inside another element: the caption stays, the slot renders nothing", () => {
        const html = render(
            <>
                <div>
                    <AccordionHeader>
                        <b>Custom header</b>
                    </AccordionHeader>
                </div>
                <p>Body</p>
            </>,
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- verify the legacy caption fallback for a nested header
            { caption: "Caption" }
        );

        expect(html).toContain("Caption");
        expect(html).not.toContain("Custom header");
    });
});
