// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { MultiselectItem } from "../types";
import Multiselect from "./index";

const LABEL = { caption: "Languages" };

const items: Array<MultiselectItem> = [
    { id: "1", value: "alpha", displayValue: "Alpha", selected: false },
    { id: "2", value: "beta", displayValue: "Beta", selected: false },
    { id: "3", value: "gamma", displayValue: "Gamma", selected: false }
];

const trigger = (): HTMLElement => screen.getByRole("button", { name: "Languages" });

const option = (name: string): HTMLElement => screen.getByRole("option", { name });

const checkbox = (name: string): HTMLInputElement => screen.getByRole("checkbox", { name }) as HTMLInputElement;

afterEach(cleanup);

describe("Multiselect (interaction)", () => {
    it("keeps the focus on the checkbox that is toggled from the keyboard, and the list stays open", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn<(item: MultiselectItem, selected: boolean) => void>();
        render(<Multiselect label={LABEL} items={items} onChange={onChange} />);

        await user.click(trigger());
        expect(trigger().getAttribute("aria-expanded")).toBe("true");

        // The checkbox is clicked with the mouse and so takes the focus; the option around it is the Tab stop, not the checkbox
        await user.click(checkbox("Beta"));

        expect(document.activeElement).toBe(checkbox("Beta"));
        expect(option("Beta").getAttribute("aria-selected")).toBe("true");
        expect(onChange).toHaveBeenLastCalledWith(items[1], true);

        await user.keyboard(" ");

        expect(checkbox("Beta").checked).toBe(false);
        expect(option("Beta").getAttribute("aria-selected")).toBe("false");
        expect(document.activeElement).toBe(checkbox("Beta"));
        expect(onChange).toHaveBeenLastCalledWith(items[1], false);

        await user.keyboard(" ");

        expect(checkbox("Beta").checked).toBe(true);
        expect(document.activeElement).toBe(checkbox("Beta"));
        expect(trigger().getAttribute("aria-expanded")).toBe("true");
    });

    it("toggles the focused option with Space and Enter; Escape closes the list and returns the focus to the trigger", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn<(item: MultiselectItem, selected: boolean) => void>();
        render(<Multiselect label={LABEL} items={items} onChange={onChange} />);

        await user.tab();
        expect(document.activeElement).toBe(trigger());

        // The option is the Tab stop of the keyboard: its checkbox is left out of the Tab order
        await user.keyboard("{ArrowDown}");

        expect(trigger().getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(option("Alpha"));
        expect(checkbox("Alpha").tabIndex).toBe(-1);

        await user.keyboard(" ");

        expect(option("Alpha").getAttribute("aria-selected")).toBe("true");
        expect(document.activeElement).toBe(option("Alpha"));

        await user.keyboard("{ArrowDown}{Enter}");

        expect(document.activeElement).toBe(option("Beta"));
        expect(option("Beta").getAttribute("aria-selected")).toBe("true");
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(trigger().getAttribute("aria-expanded")).toBe("true");

        await user.keyboard("{Escape}");

        expect(trigger().getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(trigger());
    });

    it("keeps the selection order, skips missing chips and uses the first match for duplicate ids", () => {
        const duplicate = { ...items[0]!, displayValue: "Duplicate" };
        const { container } = render(
            <Multiselect
                onChange={vi.fn()}
                items={[...items, duplicate]}
                value={["2", "missing", "1"]}
                resultDisplayConfig={{ position: "label" }}
            />
        );
        expect(container.querySelector(".bbr-multiselect__chips-container")?.textContent).toBe("BetaAlpha");
    });
});

it("clears the selection from the trigger icon without opening the list", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<Multiselect items={items.map((item) => ({ ...item, selected: true }))} label={LABEL} onClear={onClear} onChange={vi.fn()} />);
    const clear = trigger().querySelector(".bi-plus-lg");
    if (!clear) {
        throw new Error("Missing clear icon");
    }
    await user.click(clear);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().querySelector(".bi-plus-lg")).toBeNull();
});

it.each(["label", "belowLabel"] as const)("disables custom chip actions in the %s position", async (position) => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const control = (disabled: boolean) => (
        <Multiselect items={items} value={["1"]} disabled={disabled} onChange={vi.fn()} resultDisplayConfig={{ position, onClick }} />
    );
    const { container, rerender } = render(control(false));

    await user.click(screen.getByRole("button", { name: "Alpha" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(control(true));
    expect(screen.queryByRole("button", { name: "Alpha" })).toBeNull();
    await user.click(container.querySelector(".bbr-chip")!);
    expect(onClick).toHaveBeenCalledTimes(1);
});
