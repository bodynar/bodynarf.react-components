// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import Tag from "../index";

/** The delete (×) control of the tag, by its accessible name */
const deleteControl = (name = "Remove"): HTMLButtonElement => screen.getByRole("button", { name }) as HTMLButtonElement;

afterEach(cleanup);

describe("Tag (interaction)", () => {
    it("is neither a control nor a Tab stop without onClick and onRemove", async () => {
        const user = userEvent.setup();

        render(
            <>
                <Tag content="react" />
                <input aria-label="After" />
            </>
        );

        expect(screen.queryByRole("button")).toBeNull();
        expect(screen.getByText("react").tagName).toBe("SPAN");

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
    });

    it("calls onRemove on a click on the delete control, which is named by removeLabel", async () => {
        const onRemove = vi.fn();
        const user = userEvent.setup();

        render(<Tag content="react" onRemove={onRemove} removeLabel="Delete react" />);

        await user.click(screen.getByRole("button", { name: "Delete react" }));

        expect(onRemove).toHaveBeenCalledTimes(1);
    });

    it("calls onRemove on Enter and on Space on the focused delete control", async () => {
        const onRemove = vi.fn();
        const user = userEvent.setup();

        render(<Tag content="react" onRemove={onRemove} />);

        // The tag itself takes no focus: Tab lands on the delete control
        await user.tab();

        expect(document.activeElement).toBe(deleteControl());

        await user.keyboard("{Enter}");

        expect(onRemove).toHaveBeenCalledTimes(1);

        await user.keyboard(" ");

        expect(onRemove).toHaveBeenCalledTimes(2);
    });

    it("is a button when onClick is set: Tab lands on it, and Enter and Space call onClick", async () => {
        const onClick = vi.fn();
        const user = userEvent.setup();

        render(
            <>
                <Tag content="react" onClick={onClick} />
                <input aria-label="After" />
            </>
        );

        const tag = screen.getByRole("button", { name: "react" });

        expect(tag.tagName).toBe("BUTTON");

        await user.tab();

        expect(document.activeElement).toBe(tag);

        await user.keyboard("{Enter}");
        await user.keyboard(" ");

        expect(onClick).toHaveBeenCalledTimes(2);

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
    });

    it("calls onClick alone on a click on a clickable tag that can be removed", async () => {
        const onClick = vi.fn();
        const onRemove = vi.fn();
        const user = userEvent.setup();

        render(<Tag content="react" onClick={onClick} onRemove={onRemove} />);

        await user.click(screen.getByRole("button", { name: "react" }));

        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onRemove).not.toHaveBeenCalled();
    });

    it("keeps the click on the delete control from the clickable tag", async () => {
        const onClick = vi.fn();
        const onRemove = vi.fn();
        const user = userEvent.setup();

        render(<Tag content="react" onClick={onClick} onRemove={onRemove} />);

        await user.click(deleteControl());

        expect(onRemove).toHaveBeenCalledTimes(1);
        expect(onClick).not.toHaveBeenCalled();
    });

    it("keeps the delete control a Tab stop of its own after the clickable tag", async () => {
        const user = userEvent.setup();

        render(<Tag content="react" onClick={vi.fn()} onRemove={vi.fn()} />);

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("button", { name: "react" }));

        await user.tab();

        expect(document.activeElement).toBe(deleteControl());
    });
});
