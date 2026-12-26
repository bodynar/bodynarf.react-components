// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import TimePicker from "../index";
import { type TimeValue } from "../types";

const LABEL = { caption: "Start" };

const field = (): HTMLInputElement => screen.getByRole("textbox", { name: "Start" }) as HTMLInputElement;

const periodToggle = (): HTMLButtonElement => screen.getByRole("button", { name: "Toggle AM/PM" }) as HTMLButtonElement;

const clearButton = (): HTMLButtonElement | null => screen.queryByRole("button", { name: "Clear" }) as HTMLButtonElement | null;

const column = (name: string): HTMLElement => screen.getByRole("listbox", { name }) as HTMLElement;

const columnNames = (): Array<string | null> => screen.getAllByRole("listbox").map((element) => element.getAttribute("aria-label"));

const cell = (columnName: string, name: string): HTMLElement => within(column(columnName)).getByRole("option", { name }) as HTMLElement;

/** Every option of the picker */
const cells = (): Array<HTMLElement> => screen.getAllByRole("option");

/** The caret of the field: where it starts and ends */
const caret = (): Array<number | null> => [field().selectionStart, field().selectionEnd];

/** Puts the caret into the field the way the user does: Home, then the arrows to the right */
const placeCaret = async (user: ReturnType<typeof userEvent.setup>, position: number): Promise<void> => {
    await user.keyboard(`{Home}${"{ArrowRight}".repeat(position)}`);
};

/** Brings the focus to the picker field and opens the picker with the key */
const openPicker = async (user: ReturnType<typeof userEvent.setup>, key: string): Promise<void> => {
    await user.tab();

    expect(document.activeElement).toBe(field());

    await user.keyboard(key);
};

afterEach(cleanup);

describe("TimePicker, variant: input (interaction)", () => {
    it("steps the hours under the caret up from the empty field, keeps them selected and reports the time", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} onValueChange={onValueChange} />);

        await user.click(field());
        await placeCaret(user, 0);
        await user.keyboard("{ArrowUp}");

        expect(field().value).toBe("01:00");
        expect(caret()).toEqual([0, 2]);
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ hours: 1, minutes: 0 });
    });

    it("steps the hours under the caret down from the empty field to 23", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} onValueChange={onValueChange} />);

        await user.click(field());
        await placeCaret(user, 0);
        await user.keyboard("{ArrowDown}");

        expect(field().value).toBe("23:00");
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ hours: 23, minutes: 0 });
    });

    it("steps the minutes under the caret up and down and reports the time", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} defaultValue={{ hours: 9, minutes: 30 }} onValueChange={onValueChange} />);

        await user.click(field());
        await placeCaret(user, 3);
        await user.keyboard("{ArrowUp}");

        expect(field().value).toBe("09:31");
        expect(caret()).toEqual([3, 5]);
        expect(onValueChange).toHaveBeenLastCalledWith({ hours: 9, minutes: 31 });

        await user.keyboard("{ArrowDown}");

        expect(field().value).toBe("09:30");
        expect(onValueChange).toHaveBeenLastCalledWith({ hours: 9, minutes: 30 });
    });

    it("wraps the minutes around at 59 without carrying over to the hours", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} defaultValue={{ hours: 9, minutes: 59 }} onValueChange={onValueChange} />);

        await user.click(field());
        await placeCaret(user, 3);
        await user.keyboard("{ArrowUp}");

        expect(field().value).toBe("09:00");
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ hours: 9, minutes: 0 });
    });

    it("steps the seconds under the caret when the seconds are shown", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} showSeconds defaultValue={{ hours: 8, minutes: 20, seconds: 5 }} onValueChange={onValueChange} />);

        await user.click(field());
        await placeCaret(user, 6);
        await user.keyboard("{ArrowUp}");

        expect(field().value).toBe("08:20:06");
        expect(caret()).toEqual([6, 8]);
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ hours: 8, minutes: 20, seconds: 6 });
    });

    it("reverts the incomplete text to the committed time on Enter and reports nothing", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} defaultValue={{ hours: 9, minutes: 30 }} onValueChange={onValueChange} />);

        // The typed digits replace the shown time, as a user does instead of appending
        await user.click(field());
        field().select();
        await user.keyboard("12");

        expect(field().value).toBe("12:");

        await user.keyboard("{Enter}");

        expect(field().value).toBe("09:30");
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it("flips the period of the time with the AM/PM toggle and reports the new time", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} use12Hours defaultValue={{ hours: 9, minutes: 30 }} onValueChange={onValueChange} />);

        expect(periodToggle().textContent).toBe("AM");

        await user.click(periodToggle());

        expect(periodToggle().textContent).toBe("PM");
        expect(field().value).toBe("09:30");
        expect(onValueChange).toHaveBeenLastCalledWith({ hours: 21, minutes: 30 });

        await user.click(periodToggle());

        expect(periodToggle().textContent).toBe("AM");
        expect(onValueChange).toHaveBeenLastCalledWith({ hours: 9, minutes: 30 });
    });

    it("remembers the period set with the toggle for the digits typed later", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} use12Hours onValueChange={onValueChange} />);

        await user.click(periodToggle());

        expect(periodToggle().textContent).toBe("PM");
        expect(onValueChange).not.toHaveBeenCalled();

        await user.click(field());
        await user.keyboard("1030");

        expect(field().value).toBe("10:30");
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ hours: 22, minutes: 30 });
    });

    it("clears the time with the clear button, reports it and hides the button", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} clearable defaultValue={{ hours: 9, minutes: 30 }} onValueChange={onValueChange} />);

        const clear = screen.getByRole("button", { name: "Clear" });

        await user.click(clear);

        expect(field().value).toBe("");
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith(undefined);
        expect(clearButton()).toBeNull();
    });
});

describe("TimePicker, variant: picker (interaction)", () => {
    it("opens the picker on Enter and brings the focus to its first cell", async () => {
        const user = userEvent.setup();

        render(<TimePicker label={LABEL} variant="picker" />);

        expect(field().getAttribute("aria-haspopup")).toBe("listbox");
        expect(field().getAttribute("aria-expanded")).toBe("false");
        expect(screen.queryByRole("listbox")).toBeNull();

        await openPicker(user, "{Enter}");

        expect(field().getAttribute("aria-expanded")).toBe("true");
        expect(columnNames()).toEqual(["Hours", "Minutes"]);
        expect(document.activeElement).toBe(cell("Hours", "00"));
    });

    it("opens the picker on Space and brings the focus to its first cell", async () => {
        const user = userEvent.setup();

        render(<TimePicker label={LABEL} variant="picker" />);

        await openPicker(user, " ");

        expect(field().getAttribute("aria-expanded")).toBe("true");
        expect(columnNames()).toEqual(["Hours", "Minutes"]);
        expect(document.activeElement).toBe(cell("Hours", "00"));
    });

    it("opens the picker on ArrowDown and brings the focus to the cell of the time", async () => {
        const user = userEvent.setup();

        render(<TimePicker label={LABEL} variant="picker" defaultValue={{ hours: 9, minutes: 30 }} />);

        await openPicker(user, "{ArrowDown}");

        expect(field().getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(cell("Hours", "09"));
    });

    it("keeps the roles of a listbox with options, marks the selected cells and leaves a single tab stop", async () => {
        const user = userEvent.setup();

        render(<TimePicker label={LABEL} variant="picker" defaultValue={{ hours: 9, minutes: 30 }} />);

        await openPicker(user, "{Enter}");

        expect(within(column("Hours")).getAllByRole("option")).toHaveLength(24);
        expect(within(column("Minutes")).getAllByRole("option")).toHaveLength(60);
        expect(cell("Hours", "09").getAttribute("aria-selected")).toBe("true");
        expect(cell("Minutes", "30").getAttribute("aria-selected")).toBe("true");
        expect(cell("Hours", "08").getAttribute("aria-selected")).toBe("false");
        expect(cell("Minutes", "31").getAttribute("aria-selected")).toBe("false");

        // The tab stop stands on the cell of the hours alone, the rest of the cells are out of the Tab order
        expect(cells().filter((element) => element.tabIndex === 0)).toEqual([cell("Hours", "09")]);
        expect(document.activeElement).toBe(cell("Hours", "09"));
    });

    it("closes the picker on Escape and brings the focus back to the field", async () => {
        const user = userEvent.setup();

        render(<TimePicker label={LABEL} variant="picker" />);

        await openPicker(user, "{Enter}");

        expect(document.activeElement).toBe(cell("Hours", "00"));

        await user.keyboard("{Escape}");

        expect(screen.queryByRole("listbox")).toBeNull();
        expect(field().getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(field());
    });

    it("closes the picker on Tab and keeps the focus on the field instead of moving it on", async () => {
        const user = userEvent.setup();

        render(
            <>
                <TimePicker label={LABEL} variant="picker" />
                <input aria-label="After" />
            </>
        );

        await openPicker(user, "{Enter}");
        await user.tab();

        expect(screen.queryByRole("listbox")).toBeNull();
        expect(field().getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(field());
    });

    it("selects the focused cell on Enter, reports the time and marks the cell selected", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(<TimePicker label={LABEL} variant="picker" defaultValue={{ hours: 9, minutes: 30 }} onValueChange={onValueChange} />);

        await openPicker(user, "{ArrowDown}");

        expect(document.activeElement).toBe(cell("Hours", "09"));

        await user.keyboard("{ArrowDown}");

        expect(document.activeElement).toBe(cell("Hours", "10"));

        await user.keyboard("{Enter}");

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ hours: 10, minutes: 30 });
        expect(field().value).toBe("10:30");
        expect(cell("Hours", "10").getAttribute("aria-selected")).toBe("true");
        expect(cell("Hours", "09").getAttribute("aria-selected")).toBe("false");

        // The picker stays open for the other columns
        expect(field().getAttribute("aria-expanded")).toBe("true");
        expect(cells().filter((element) => element.tabIndex === 0)).toEqual([cell("Hours", "10")]);
    });

    it("flips the period of the time with the AM/PM column and reports the new time", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(value?: TimeValue) => void>();

        render(
            <TimePicker label={LABEL} variant="picker" use12Hours defaultValue={{ hours: 9, minutes: 30 }} onValueChange={onValueChange} />
        );

        await openPicker(user, "{Enter}");

        expect(columnNames()).toEqual(["Hours", "Minutes", "AM or PM"]);
        expect(cell("AM or PM", "AM").getAttribute("aria-selected")).toBe("true");

        // The arrows to the right cross the columns
        await user.keyboard("{ArrowRight}");
        await user.keyboard("{ArrowRight}");

        expect(document.activeElement).toBe(cell("AM or PM", "PM"));

        await user.keyboard("{Enter}");

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ hours: 21, minutes: 30 });
        expect(field().value).toBe("09:30 PM");
        expect(cell("AM or PM", "PM").getAttribute("aria-selected")).toBe("true");
        expect(cell("AM or PM", "AM").getAttribute("aria-selected")).toBe("false");
    });

    it("rounds a partial minute up at the lower bound and down at the upper bound", async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        render(<TimePicker label={LABEL} variant="picker" min="09:30:45" max="10:10:50" onValueChange={change} />);
        await user.click(field());
        await user.click(cell("Hours", "09"));
        expect(change).toHaveBeenLastCalledWith(expect.objectContaining({ hours: 9, minutes: 31 }));
        await user.click(cell("Hours", "10"));
        expect(change).toHaveBeenLastCalledWith(expect.objectContaining({ hours: 10, minutes: 10 }));
    });

    it("disables all cells when no whole minute is in range", async () => {
        const user = userEvent.setup();
        render(<TimePicker label={LABEL} variant="picker" min="09:30:45" max="09:30:59" />);
        await user.click(field());
        expect(cells().length).toBeGreaterThan(0);
        expect(cells().every((option) => option.hasAttribute("disabled"))).toBe(true);
    });

    it("allows a PM-only range before a time is selected and preserves seconds", async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        render(<TimePicker label={LABEL} variant="picker" min="13:02:45" showSeconds use12Hours onValueChange={change} />);
        await user.click(field());
        await user.click(cell("AM or PM", "PM"));
        await user.click(cell("Hours", "01"));
        expect(change).toHaveBeenLastCalledWith({ hours: 13, minutes: 2, seconds: 45 });
    });
});
