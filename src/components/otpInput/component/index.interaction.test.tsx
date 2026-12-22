// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import OtpInput from "../index";

/** The cell number `index` of the six: every cell is named for the screen readers */
const cell = (index: number): HTMLInputElement => screen.getByRole("textbox", { name: `Character ${index} of 6` }) as HTMLInputElement;

/** The characters of the cells, in the order of the row */
const characters = (): Array<string> => screen.getAllByRole("textbox").map((input) => (input as HTMLInputElement).value);

const focusedCell = (): HTMLInputElement | null => document.activeElement as HTMLInputElement | null;

afterEach(cleanup);

describe("OtpInput (interaction)", () => {
    it("moves the focus to the next cell once a character is typed into a cell, and reports the value", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();

        expect(focusedCell()).toBe(cell(1));

        await user.type(cell(1), "5");

        expect(cell(1).value).toBe("5");
        expect(focusedCell()).toBe(cell(2));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("5");
    });

    it("fills the cells one by one as the characters are typed and keeps the focus in the last cell", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.type(cell(1), "123456");

        expect(characters()).toEqual(["1", "2", "3", "4", "5", "6"]);
        expect(focusedCell()).toBe(cell(6));
        expect(onChange).toHaveBeenLastCalledWith("123456");
        expect(onChange).toHaveBeenCalledTimes(6);
    });

    it("moves the focus back and erases the previous cell on Backspace in an empty cell", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput defaultValue="12" onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}{ArrowRight}{Backspace}");

        expect(focusedCell()).toBe(cell(2));
        expect(characters()).toEqual(["1", "", "", "", "", ""]);
        expect(onChange).toHaveBeenCalledExactlyOnceWith("1");
    });

    it("erases the character of the cell and keeps the focus there on Backspace in a filled cell", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput defaultValue="1" onChange={onChange} />);

        await user.tab();
        await user.keyboard("{Backspace}");

        expect(focusedCell()).toBe(cell(1));
        expect(characters()).toEqual(["", "", "", "", "", ""]);
        expect(onChange).toHaveBeenCalledExactlyOnceWith("");
    });

    it("keeps the focus and reports nothing on Backspace in the first cell while it is empty", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.keyboard("{Backspace}");

        expect(focusedCell()).toBe(cell(1));
        expect(onChange).not.toHaveBeenCalled();
    });

    it("moves the focus to the previous cell with ArrowLeft and to the next one with ArrowRight, reporting nothing", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}");

        expect(focusedCell()).toBe(cell(2));

        await user.keyboard("{ArrowRight}");

        expect(focusedCell()).toBe(cell(3));

        await user.keyboard("{ArrowLeft}");

        expect(focusedCell()).toBe(cell(2));
        expect(onChange).not.toHaveBeenCalled();
    });

    it("keeps the focus in the first cell on ArrowLeft and in the last cell on ArrowRight", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowLeft}");

        expect(focusedCell()).toBe(cell(1));

        await user.type(cell(1), "123456");
        await user.keyboard("{ArrowRight}");

        expect(focusedCell()).toBe(cell(6));
        expect(onChange).toHaveBeenLastCalledWith("123456");
    });

    it("fills the cells from the focused one on paste and moves the focus past the last filled one", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.paste("123456");

        expect(characters()).toEqual(["1", "2", "3", "4", "5", "6"]);
        expect(focusedCell()).toBe(cell(6));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("123456");
    });

    it("fills the cells from the focused one on paste and leaves the ones before it alone", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput defaultValue="12" onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}{ArrowRight}");
        await user.paste("34");

        expect(characters()).toEqual(["1", "2", "3", "4", "", ""]);
        expect(focusedCell()).toBe(cell(5));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("1234");
    });

    it("cuts a pasted code at the end of the row", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput defaultValue="123" onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
        await user.paste("456789");

        expect(characters()).toEqual(["1", "2", "3", "4", "5", "6"]);
        expect(focusedCell()).toBe(cell(6));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("123456");
    });

    it("fills the cells from the first empty one on paste while the cells before the focused one are empty, and the code is not cut", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
        await user.paste("123456");

        expect(characters()).toEqual(["1", "2", "3", "4", "5", "6"]);
        expect(focusedCell()).toBe(cell(6));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("123456");
    });

    it("cuts a pasted code by the room from the first empty cell, not from the focused one", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput defaultValue="1234" onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
        await user.paste("5678");

        expect(characters()).toEqual(["1", "2", "3", "4", "5", "6"]);
        expect(focusedCell()).toBe(cell(6));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("123456");
    });

    it("writes a character typed into a cell with empty cells before it into the first empty one, and the focus follows", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}{ArrowRight}");
        await user.keyboard("7");

        expect(characters()).toEqual(["7", "", "", "", "", ""]);
        expect(focusedCell()).toBe(cell(2));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("7");
    });

    it("reports nothing and keeps the focus on a paste without characters", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}{ArrowRight}");
        await user.paste("  ");

        expect(characters()).toEqual(["", "", "", "", "", ""]);
        expect(focusedCell()).toBe(cell(3));
        expect(onChange).not.toHaveBeenCalled();
    });

    it("drops the separators of a formatted code on paste while numbersOnly is set", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.paste("123 456");

        expect(characters()).toEqual(["1", "2", "3", "4", "5", "6"]);
        expect(onChange).toHaveBeenCalledExactlyOnceWith("123456");
    });

    it("ignores a letter while numbersOnly is set: the cell stays empty and the focus stays in it", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput onChange={onChange} />);

        await user.tab();
        await user.type(cell(1), "a");

        expect(cell(1).value).toBe("");
        expect(focusedCell()).toBe(cell(1));
        expect(onChange).not.toHaveBeenCalled();
    });

    it("accepts a letter without numbersOnly and moves on", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput numbersOnly={false} onChange={onChange} />);

        await user.tab();
        await user.type(cell(1), "a");

        expect(cell(1).value).toBe("a");
        expect(focusedCell()).toBe(cell(2));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("a");
    });

    it("selects the character of the cell that takes the focus, so that typing replaces it", async () => {
        const onChange = vi.fn<(value: string) => void>();
        const user = userEvent.setup();

        render(<OtpInput defaultValue="123456" onChange={onChange} />);

        await user.tab();

        expect(cell(1).selectionStart).toBe(0);
        expect(cell(1).selectionEnd).toBe(1);

        await user.keyboard("9");

        expect(characters()).toEqual(["9", "2", "3", "4", "5", "6"]);
        expect(focusedCell()).toBe(cell(2));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("923456");
    });

    it("focuses the first cell on mount with autoFocus", () => {
        render(<OtpInput autoFocus onChange={vi.fn()} />);

        expect(focusedCell()).toBe(cell(1));
    });
});
