// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, type ReactElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Accordion from "../index";

type PanelProps = {
    expanded?: boolean;
    header?: ReactNode;
    onToggle: (collapsed: boolean) => void;
};

/** A panel with the text "Details" in its header */
const Panel: FC<PanelProps> = ({ onToggle, expanded, header = "Details" }) => (
    <Accordion expanded={expanded} onToggle={onToggle}>
        <Accordion.Header>{header}</Accordion.Header>
        <p>Content</p>
    </Accordion>
);

/** The header has the button role; its name starts with its text, whatever controls stand in it */
const header = (): HTMLElement => screen.getByRole("button", { name: /^Details/ });

const expanded = (): string | null => header().getAttribute("aria-expanded");

afterEach(cleanup);

describe("Accordion (interaction)", () => {
    it("reports onToggle only for a toggle made by the user: not on the mount and not on a re-render with a new handler", async () => {
        const user = userEvent.setup();
        const first = vi.fn<(collapsed: boolean) => void>();
        const second = vi.fn<(collapsed: boolean) => void>();
        const { rerender } = render(<Panel onToggle={first} />);

        rerender(<Panel onToggle={second} />);
        expect(expanded()).toBe("false");
        expect(first).not.toHaveBeenCalled();
        expect(second).not.toHaveBeenCalled();

        // The argument tells that the panel has just collapsed
        await user.click(header());

        expect(expanded()).toBe("true");
        expect(first).not.toHaveBeenCalled();
        expect(second).toHaveBeenCalledExactlyOnceWith(false);

        await user.keyboard("{Enter}");

        expect(expanded()).toBe("false");
        expect(second).toHaveBeenLastCalledWith(true);
    });

    it("toggles from the keyboard with Enter and Space on the header", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(collapsed: boolean) => void>();
        render(<Panel onToggle={onToggle} />);

        await user.tab();
        expect(document.activeElement).toBe(header());

        await user.keyboard("{Enter}");
        expect(expanded()).toBe("true");

        await user.keyboard(" ");
        expect(expanded()).toBe("false");

        expect(onToggle).toHaveBeenCalledTimes(2);
    });

    it("keeps the state of the parent while it is given: a toggle is reported and changes nothing until the prop changes", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(collapsed: boolean) => void>();
        const { rerender } = render(<Panel onToggle={onToggle} expanded={false} />);

        await user.click(header());

        expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
        expect(expanded()).toBe("false");

        rerender(<Panel onToggle={onToggle} expanded />);

        expect(expanded()).toBe("true");
        expect(onToggle).toHaveBeenCalledTimes(1);
    });

    it("lets a control in the header keep its click and its keys: the panel stays as it was", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(collapsed: boolean) => void>();
        const onInfo = vi.fn();
        const headerWithControl: ReactElement = (
            <>
                <span>Details</span>
                <button type="button" onClick={onInfo}>
                    Info
                </button>
            </>
        );
        render(<Panel onToggle={onToggle} header={headerWithControl} />);

        const info = screen.getByRole("button", { name: "Info" });
        await user.click(info);

        expect(onInfo).toHaveBeenCalledTimes(1);
        expect(expanded()).toBe("false");

        // The click leaves the focus on the control: Shift+Tab reaches the header, Tab comes back
        expect(document.activeElement).toBe(info);
        await user.tab({ shift: true });
        expect(document.activeElement).toBe(header());

        await user.tab();
        expect(document.activeElement).toBe(info);

        await user.keyboard("{Enter}");
        expect(onInfo).toHaveBeenCalledTimes(2);
        expect(expanded()).toBe("false");

        await user.keyboard(" ");
        expect(onInfo).toHaveBeenCalledTimes(3);
        expect(expanded()).toBe("false");
        expect(onToggle).not.toHaveBeenCalled();
    });
});

it("updates the height when expanded content changes without a size change", () => {
    const { rerender } = render(
        <Accordion expanded>
            <p>Short</p>
        </Accordion>
    );
    const content = screen.getByText("Short").parentElement;
    if (!content) {
        throw new Error("Missing panel content");
    }
    Object.defineProperty(content, "scrollHeight", { configurable: true, value: 240 });
    rerender(
        <Accordion expanded>
            <p>Longer</p>
        </Accordion>
    );
    expect(screen.getByRole("region").style.maxHeight).toBe("240px");
});
