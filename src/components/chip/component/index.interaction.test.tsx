// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import Chip from "../index";

/** The clickable chip: a `span` with the role of a button, named by its content */
const chip = (): HTMLElement => screen.getByRole("button", { name: "react" }) as HTMLElement;

/** The remove (×) control inside the chip, by its accessible name */
const deleteControl = (name = "Remove"): HTMLButtonElement => screen.getByRole("button", { name }) as HTMLButtonElement;

afterEach(cleanup);

describe("Chip (interaction)", () => {
    it("has no role and is no Tab stop without onClick and onRemove", async () => {
        const user = userEvent.setup();

        render(
            <>
                <Chip content="react" />
                <input aria-label="After" />
            </>
        );

        expect(screen.queryByRole("button")).toBeNull();
        expect(screen.getByText("react").tagName).toBe("SPAN");

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
    });

    it("calls onRemove on a click on the remove control, which is named by removeLabel", async () => {
        const onRemove = vi.fn();
        const user = userEvent.setup();

        render(<Chip content="react" onRemove={onRemove} removeLabel="Delete react" />);

        await user.click(screen.getByRole("button", { name: "Delete react" }));

        expect(onRemove).toHaveBeenCalledTimes(1);
    });

    it("calls onRemove on Enter and on Space on the focused remove control", async () => {
        const onRemove = vi.fn();
        const user = userEvent.setup();

        render(<Chip content="react" onRemove={onRemove} />);

        // The chip itself takes no focus: Tab lands on the remove control
        await user.tab();

        expect(document.activeElement).toBe(deleteControl());

        await user.keyboard("{Enter}");

        expect(onRemove).toHaveBeenCalledTimes(1);

        await user.keyboard(" ");

        expect(onRemove).toHaveBeenCalledTimes(2);
    });

    it("is a button by its role and a Tab stop when onClick is set: Enter and Space call onClick", async () => {
        const onClick = vi.fn();
        const user = userEvent.setup();

        render(
            <>
                <Chip content="react" onClick={onClick} />
                <input aria-label="After" />
            </>
        );

        expect(chip().tagName).toBe("SPAN");
        expect(chip().tabIndex).toBe(0);

        await user.tab();

        expect(document.activeElement).toBe(chip());

        await user.keyboard("{Enter}");

        expect(onClick).toHaveBeenCalledTimes(1);

        await user.keyboard(" ");

        expect(onClick).toHaveBeenCalledTimes(2);

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
    });

    it("calls onClick on a click on the clickable chip", async () => {
        const onClick = vi.fn();
        const user = userEvent.setup();

        render(<Chip content="react" onClick={onClick} />);

        await user.click(chip());

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("keeps the click on the remove control from the clickable chip", async () => {
        const onClick = vi.fn();
        const onRemove = vi.fn();
        const user = userEvent.setup();

        render(<Chip content="react" onClick={onClick} onRemove={onRemove} />);

        expect(chip().contains(deleteControl())).toBe(false);
        await user.click(deleteControl());

        expect(onRemove).toHaveBeenCalledTimes(1);
        expect(onClick).not.toHaveBeenCalled();
    });

    it("keeps the primary and remove actions independently operable", async () => {
        const onClick = vi.fn();
        const onRemove = vi.fn();
        const user = userEvent.setup();

        render(<Chip content="react" onClick={onClick} onRemove={onRemove} />);

        await user.tab();

        expect(document.activeElement).toBe(chip());

        await user.keyboard("{Enter}");
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onRemove).not.toHaveBeenCalled();
        onClick.mockClear();

        await user.tab();

        expect(document.activeElement).toBe(deleteControl());

        await user.keyboard("{Enter}");

        expect(onRemove).toHaveBeenCalledTimes(1);
        expect(onClick).not.toHaveBeenCalled();

        await user.keyboard(" ");
        expect(onRemove).toHaveBeenCalledTimes(2);
        expect(onClick).not.toHaveBeenCalled();
    });
});
