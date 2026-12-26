// @vitest-environment jsdom
import { type FC, type ReactElement, useRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import TableOfContents from "../index";

const allIds = ["intro", "usage", "api"];

const items = [
    { label: "Intro", anchor: "#intro" },
    { label: "Usage", anchor: "#usage" },
    { label: "API", anchor: "#api" }
];

type PageProps = {
    /** The table of contents gets the container as `root` through a ref */
    withRoot?: boolean;
    /** The sections stand in a container that can scroll; without it the window scrolls them */
    withContainer?: boolean;
    /** The sections that are on the page now */
    ids?: Array<string>;
    scrollOffset?: number;
    activationLine?: number;
};

/** Three sections, a table of contents over them, and the container that scrolls the sections unless the window does */
const Page: FC<PageProps> = ({ withRoot = false, withContainer = true, ids = allIds, scrollOffset, activationLine }): ReactElement => {
    const containerRef = useRef<HTMLDivElement>(null);

    const sections = ids.map((id) => (
        <h2 key={id} id={id}>
            {id}
        </h2>
    ));

    return (
        <>
            {withContainer ? (
                <div ref={containerRef} style={{ overflowY: "auto", height: 300 }}>
                    {sections}
                </div>
            ) : (
                sections
            )}
            <TableOfContents
                items={items}
                title="On this page"
                scrollOffset={scrollOffset}
                activationLine={activationLine}
                root={withRoot ? containerRef : undefined}
            />
        </>
    );
};

/** The page as the browser would measure it: jsdom lays nothing out, so every number is set by the test */
type Layout = {
    /** How far the container is scrolled */
    scrollTop: number;
    /** What the container shows at once */
    clientHeight: number;
    /** How long the content of the container is */
    scrollHeight: number;
    /** From the top of the content to the top of every section */
    tops: Record<string, number>;
};

/** A container 1000 px high with 3000 px of content: the sections stand at 0, 400 and 2500 px */
const createLayout = (): Layout => ({ scrollTop: 0, clientHeight: 1000, scrollHeight: 3000, tops: { intro: 0, usage: 400, api: 2500 } });

/** The top edge of every element the test has placed; the rest keeps measuring as zeros */
const placed = new WeakMap<Element, () => number>();

const rect = (top: number): DOMRect =>
    ({ top, bottom: top, left: 0, right: 0, width: 0, height: 0, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

/** Stands the element at the top edge the function gives: the container stays, its content moves with the scroll */
const place = (element: Element, top: () => number): void => {
    placed.set(element, top);
};

/** Gives the container its size and its scroll position: in jsdom the three are read-only zeros */
const size = (container: HTMLElement, layout: Layout): void => {
    vi.spyOn(container, "clientHeight", "get").mockImplementation(() => layout.clientHeight);
    vi.spyOn(container, "scrollHeight", "get").mockImplementation(() => layout.scrollHeight);
    vi.spyOn(container, "scrollTop", "get").mockImplementation(() => layout.scrollTop);

    place(container, () => 0);
};

/** The same for the window */
const sizeWindow = (layout: Layout): void => {
    vi.spyOn(window, "scrollY", "get").mockImplementation(() => layout.scrollTop);
    vi.stubGlobal("innerHeight", layout.clientHeight);
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockImplementation(() => layout.scrollHeight);
};

const placeSections = (layout: Layout): void => {
    for (const id of Object.keys(layout.tops)) {
        const section = document.getElementById(id);

        if (section) {
            place(section, () => (layout.tops[id] ?? 0) - layout.scrollTop);
        }
    }
};

/** The component counts the positions once per frame: the frame passes inside `act`, so the update is not a warning */
const nextFrame = async (): Promise<void> => {
    await act(async () => {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    });
};

/** Scrolls to `scrollTop` and lets the component count the positions in the frame that follows */
const scroll = async (target: Element | Document, layout: Layout, scrollTop: number): Promise<void> => {
    layout.scrollTop = scrollTop;

    fireEvent.scroll(target);
    await nextFrame();
};

const link = (name: string): HTMLAnchorElement => screen.getByRole("link", { name }) as HTMLAnchorElement;

/** The entry marked as the current one, by its text */
const currentLink = (): string | null => screen.queryByRole("link", { current: "location" })?.textContent ?? null;

const section = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;

/** Stands in for `Element.prototype.scrollTo`, which jsdom does not have: the container is scrolled through it */
const containerScrollTo = vi.fn<(options?: ScrollToOptions) => void>();

beforeEach(() => {
    const measure = Element.prototype.getBoundingClientRect;

    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        const top = placed.get(this)?.();

        return top === undefined ? measure.call(this) : rect(top);
    });

    Object.defineProperty(Element.prototype, "scrollTo", { value: containerScrollTo, configurable: true, writable: true });

    containerScrollTo.mockClear();

    // jsdom prints "Not implemented" for a scroll of the window; a motion preference is not asked in jsdom at all
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: false }));
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();

    delete (Element.prototype as { scrollTo?: unknown }).scrollTo;

    // The address of the page is shared by the tests of the file
    history.replaceState(null, "", location.pathname);
});

describe("TableOfContents (interaction)", () => {
    it("is a navigation named by its title, and its entries are links in the Tab order", async () => {
        const user = userEvent.setup();

        render(<Page />);

        expect(screen.getAllByRole("link").map((entry) => entry.textContent)).toEqual(["Intro", "Usage", "API"]);
        expect(screen.getByRole("navigation", { name: "On this page" })).toBe(screen.getByRole("link", { name: "Intro" }).closest("nav"));

        await user.tab();

        expect(document.activeElement).toBe(link("Intro"));

        await user.tab();

        expect(document.activeElement).toBe(link("Usage"));
    });

    it("marks no entry while the first section is still below the line, and marks it once its top has passed the line", async () => {
        const layout = createLayout();

        layout.tops.intro = 600;

        const { container } = render(<Page withRoot />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        expect(currentLink()).toBeNull();

        await scroll(scroller, layout, 400);

        expect(currentLink()).toBe("Intro");
    });

    it("marks the last section whose top has passed the activation line as the container is scrolled", async () => {
        const layout = createLayout();

        const { container } = render(<Page withRoot />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        // The line of the 1000 px container is at 300 px: only the first section has passed it
        expect(currentLink()).toBe("Intro");

        await scroll(scroller, layout, 300);

        expect(currentLink()).toBe("Usage");
        expect(link("Usage").className).toContain("is-active");
        expect(link("Usage").getAttribute("aria-current")).toBe("location");
        expect(link("Intro").getAttribute("aria-current")).toBeNull();
        expect(link("Intro").className).not.toContain("is-active");

        await scroll(scroller, layout, 2200);

        expect(currentLink()).toBe("API");
    });

    it("counts the line as the part of the container height given by activationLine", async () => {
        const layout = createLayout();

        const { container } = render(<Page withRoot activationLine={0.5} />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        // The line is at 500 px: the second section has passed it without any scroll
        expect(currentLink()).toBe("Usage");
    });

    it("marks the last section at the end of the scroll though its top has not passed the line", async () => {
        const layout = createLayout();

        const { container } = render(<Page withRoot />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        // The last section stands at 500 px of the container: above the line at 300 px
        await scroll(scroller, layout, 1900);

        expect(currentLink()).toBe("Usage");

        // The last 1000 px of the content fill the container
        await scroll(scroller, layout, 2000);

        expect(currentLink()).toBe("API");
    });

    it("watches the container given as root alone: a scroll of another element changes nothing", async () => {
        const layout = createLayout();

        const { container } = render(<Page withRoot />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        expect(currentLink()).toBe("Intro");

        // The window is scrolled: had the container been counted, the second section would be past the line
        layout.tops.usage = 100;
        fireEvent.scroll(document);
        await nextFrame();

        expect(currentLink()).toBe("Intro");

        fireEvent.scroll(scroller);
        await nextFrame();

        expect(currentLink()).toBe("Usage");
    });

    it("watches the nearest ancestor that scrolls the sections when root is not set, and scrolls it on a click", async () => {
        const layout = createLayout();

        const user = userEvent.setup();

        const { container } = render(<Page />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        await scroll(scroller, layout, 300);

        expect(currentLink()).toBe("Usage");

        await user.click(link("API"));

        expect(containerScrollTo).toHaveBeenCalledExactlyOnceWith({ top: 2500, behavior: "smooth" });
        expect(window.scrollTo).not.toHaveBeenCalled();
    });

    it("watches the window when no ancestor of the sections scrolls, and scrolls it on a click", async () => {
        const layout = createLayout();

        const user = userEvent.setup();

        render(<Page withContainer={false} />);

        sizeWindow(layout);
        placeSections(layout);
        await nextFrame();

        await scroll(document, layout, 300);

        expect(currentLink()).toBe("Usage");

        await user.click(link("API"));

        expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 2500, behavior: "smooth" });
        expect(containerScrollTo).not.toHaveBeenCalled();
    });

    it("watches the window when the sections fit their ancestor without scrolling", async () => {
        const layout = createLayout();

        const user = userEvent.setup();

        const { container } = render(<Page />);
        const scroller = container.firstElementChild as HTMLElement;

        // The sections fit the ancestor, while the page itself is long
        size(scroller, { ...layout, scrollHeight: layout.clientHeight });
        sizeWindow(layout);
        placeSections(layout);
        await nextFrame();

        await scroll(document, layout, 300);

        expect(currentLink()).toBe("Usage");

        await user.click(link("API"));

        expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 2500, behavior: "smooth" });
        expect(containerScrollTo).not.toHaveBeenCalled();
    });

    it("scrolls the container on a click so that the section stands scrollOffset below its top edge", async () => {
        const layout = createLayout();

        const user = userEvent.setup();

        const { container } = render(<Page withRoot scrollOffset={80} />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        await scroll(scroller, layout, 100);
        await user.click(link("Usage"));

        // The section stands 400 px down the content: 400 - 80, wherever the container is now
        expect(containerScrollTo).toHaveBeenCalledExactlyOnceWith({ top: 320, behavior: "smooth" });
        expect(window.scrollTo).not.toHaveBeenCalled();
    });

    it("names the clicked section in the address and moves the focus to it for the time of the visit", async () => {
        const layout = createLayout();

        const user = userEvent.setup();

        const { container } = render(<Page withRoot />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        expect(location.hash).toBe("");

        await user.click(link("Usage"));

        expect(location.hash).toBe("#usage");
        expect(document.activeElement).toBe(section("usage"));
        expect(section("usage").getAttribute("tabindex")).toBe("-1");

        await user.tab();

        expect(document.activeElement).toBe(link("Intro"));
        expect(section("usage").hasAttribute("tabindex")).toBe(false);
    });

    it("scrolls without animation when the system asks to reduce motion", async () => {
        const layout = createLayout();

        const user = userEvent.setup();

        vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

        const { container } = render(<Page withRoot />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        await user.click(link("Usage"));

        expect(containerScrollTo).toHaveBeenCalledExactlyOnceWith({ top: 400, behavior: "instant" });
    });

    it("scrolls nothing on a click at an entry whose section is not on the page, and keeps the focus on the entry", async () => {
        const layout = createLayout();

        const user = userEvent.setup();

        const { container } = render(<Page withRoot ids={["intro", "usage"]} />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        await user.click(link("API"));

        expect(containerScrollTo).not.toHaveBeenCalled();
        expect(window.scrollTo).not.toHaveBeenCalled();
        expect(location.hash).toBe("");
        expect(document.activeElement).toBe(link("API"));
    });

    it("picks up a section that comes to the page later", async () => {
        const layout = createLayout();

        const { container, rerender } = render(<Page withRoot ids={["intro", "usage"]} />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        // At the end of the scroll the last section is the current one; the last one on the page is the second
        await scroll(scroller, layout, 2000);

        expect(currentLink()).toBe("Usage");

        rerender(<Page withRoot />);
        placeSections(layout);
        await nextFrame();

        expect(currentLink()).toBe("API");
    });

    it("counts the positions again when the window is resized", async () => {
        const layout = createLayout();

        const { container } = render(<Page withRoot />);
        const scroller = container.firstElementChild as HTMLElement;

        size(scroller, layout);
        placeSections(layout);
        await nextFrame();

        expect(currentLink()).toBe("Intro");

        // The content above the second section gets shorter
        layout.tops.usage = 200;

        expect(currentLink()).toBe("Intro");

        fireEvent.resize(window);
        await nextFrame();

        expect(currentLink()).toBe("Usage");
    });
});

it("resolves literal fragment ids and ignores malformed selectors without breaking other links", async () => {
    render(
        <>
            <h2 id="123:abc">Section</h2>
            <TableOfContents
                items={[
                    { label: "Broken", anchor: "[" },
                    { label: "Valid", anchor: "#123:abc" }
                ]}
            />
        </>
    );
    await nextFrame();
    fireEvent.click(link("Broken"));
    expect(window.scrollTo).not.toHaveBeenCalled();
    fireEvent.click(link("Valid"));
    expect(document.activeElement).toBe(screen.getByText("Section"));
});
