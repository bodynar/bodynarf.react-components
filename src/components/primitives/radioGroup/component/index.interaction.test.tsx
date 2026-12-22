// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { RadioItem } from "../types";
import RadioGroup from "./index";

const items: RadioItem[] = [
    { id: "first", value: "1", displayValue: "First" },
    { id: "second", value: "2", displayValue: "Second" }
];

const radio = (name: string): HTMLInputElement => screen.getByRole("radio", { name }) as HTMLInputElement;

afterEach(cleanup);

describe("RadioGroup (interaction)", () => {
    it("works without value: an option is selected by a click and reported", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        render(<RadioGroup items={items} onValueChange={onValueChange} />);

        expect(screen.queryAllByRole("radio", { checked: true })).toEqual([]);

        await user.click(screen.getByRole("radio", { name: "First" }));

        expect(radio("First").checked).toBe(true);
        expect(radio("Second").checked).toBe(false);
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith(items[0]);
    });

    it("takes defaultValue: the option is checked from the start and another one is selected by a click", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        render(<RadioGroup items={items} defaultValue="second" onValueChange={onValueChange} />);

        expect(radio("Second").checked).toBe(true);
        expect(onValueChange).not.toHaveBeenCalled();

        await user.click(screen.getByRole("radio", { name: "First" }));

        expect(radio("First").checked).toBe(true);
        expect(radio("Second").checked).toBe(false);
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith(items[0]);
    });

    it("selects an option from the keyboard: Tab reaches the group and Space checks the focused option", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        render(<RadioGroup items={items} onValueChange={onValueChange} />);

        await user.tab();

        expect(document.activeElement).toBe(radio("First"));

        await user.keyboard(" ");

        expect(radio("First").checked).toBe(true);
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith(items[0]);
    });
});
