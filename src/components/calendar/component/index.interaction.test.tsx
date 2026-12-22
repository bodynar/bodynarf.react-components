// @vitest-environment jsdom
import { type FC, useState } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import Calendar from "../index";

/** January 15, 2030 is a Tuesday: it stands in the middle row of the grid, the days around it have unique numbers */
const SELECTED = new Date(2030, 0, 15);

type PickerProps = {
    allowSameDaySelect?: boolean;
    onChange: (date: Date | undefined) => void;
};

/** The calendar over January 2030 with January 15 selected; the selection is kept in the state */
const Picker: FC<PickerProps> = ({ allowSameDaySelect = false, onChange }) => {
    const [value, setValue] = useState<Date | undefined>(SELECTED);

    const handleChange = (date?: Date): void => {
        setValue(date);
        onChange(date);
    };

    return <Calendar value={value} onChange={handleChange} allowSameDaySelect={allowSameDaySelect} />;
};

const day = (date: number): HTMLButtonElement => screen.getByRole("gridcell", { name: String(date) }) as HTMLButtonElement;

/** The day that has the focus, as its number */
const focusedDay = (): string | null => document.activeElement?.textContent ?? null;

/** The numbers of the days that stay in the Tab order */
const tabStops = (): Array<number> => [5, 8, 14, 15, 16, 17, 20, 22].filter((date) => day(date).tabIndex === 0);

afterEach(cleanup);

describe("Calendar (interaction)", () => {
    it("keeps the Tab stop on the selected day alone: the other days are skipped", async () => {
        const user = userEvent.setup();

        render(<Picker onChange={vi.fn()} />);

        expect(day(15).getAttribute("aria-selected")).toBe("true");
        expect(tabStops()).toEqual([15]);

        await user.click(day(15));
        await user.tab();

        expect(document.activeElement?.getAttribute("role")).not.toBe("gridcell");
    });

    it("moves the focus over the grid with the arrows: Left and Right inside the row, Up and Down to the neighbouring rows", async () => {
        const user = userEvent.setup();

        render(<Picker onChange={vi.fn()} />);

        await user.click(day(15));

        expect(focusedDay()).toBe("15");

        await user.keyboard("{ArrowRight}");

        expect(focusedDay()).toBe("16");

        await user.keyboard("{ArrowDown}");

        expect(focusedDay()).toBe("23");

        await user.keyboard("{ArrowLeft}");

        expect(focusedDay()).toBe("22");

        await user.keyboard("{ArrowUp}");

        expect(focusedDay()).toBe("15");
    });

    it("moves the Tab stop onto the day the arrows land on", async () => {
        const user = userEvent.setup();

        render(<Picker onChange={vi.fn()} />);

        await user.click(day(15));
        await user.keyboard("{ArrowRight}");

        expect(day(16).tabIndex).toBe(0);
        expect(day(15).tabIndex).toBe(-1);
    });

    it("returns the Tab stop to the selected day when the focus leaves the grid", async () => {
        const user = userEvent.setup();

        render(
            <>
                <Picker onChange={vi.fn()} />
                <input aria-label="After" />
            </>
        );

        await user.click(day(15));
        await user.keyboard("{ArrowRight}");

        expect(day(16).tabIndex).toBe(0);

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
        expect(tabStops()).toEqual([15]);
        expect(day(16).tabIndex).toBe(-1);

        // The next Tab into the grid lands on the selected day, not on the day that had the focus before
        await user.tab({ shift: true });

        expect(focusedDay()).toBe("15");
    });

    it("returns the Tab stop to the selected day when the month changes", async () => {
        const user = userEvent.setup();

        render(<Picker onChange={vi.fn()} />);

        await user.click(screen.getByRole("button", { name: "Next" }));

        // The day only takes the focus: a click would select it
        act(() => day(16).focus());

        expect(day(16).tabIndex).toBe(0);

        await user.click(screen.getByRole("button", { name: "Previous" }));

        // January again: the day that had the focus is not in the grid, so the stop is back on the selected day
        expect(tabStops()).toEqual([15]);
        expect(day(16).tabIndex).toBe(-1);
    });

    it("moves the focus to the first day of the row with Home and to the last one with End", async () => {
        const user = userEvent.setup();

        render(<Picker onChange={vi.fn()} />);

        await user.click(day(15));
        await user.keyboard("{Home}");

        expect(focusedDay()).toBe("14");

        await user.keyboard("{End}");

        expect(focusedDay()).toBe("20");
    });

    it("keeps the focus on the day when an arrow points beyond the edge of the grid", async () => {
        const user = userEvent.setup();

        render(<Picker onChange={vi.fn()} />);

        await user.click(day(14));
        await user.keyboard("{ArrowLeft}");

        expect(focusedDay()).toBe("14");

        await user.click(day(20));
        await user.keyboard("{ArrowRight}");

        expect(focusedDay()).toBe("20");

        await user.click(day(5));
        await user.keyboard("{ArrowUp}");

        expect(focusedDay()).toBe("5");
    });

    it("selects the focused day with Enter and with Space: the selection and the Tab stop move to it", async () => {
        const onChange = vi.fn<(date: Date | undefined) => void>();
        const user = userEvent.setup();

        render(<Picker onChange={onChange} />);

        await user.click(day(15));
        await user.keyboard("{ArrowRight}{ArrowRight}{Enter}");

        expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2030, 0, 17));
        expect(day(17).getAttribute("aria-selected")).toBe("true");
        expect(day(15).getAttribute("aria-selected")).toBe("false");
        expect(tabStops()).toEqual([17]);

        await user.keyboard("{ArrowLeft} ");

        expect(onChange).toHaveBeenLastCalledWith(new Date(2030, 0, 16));
        expect(tabStops()).toEqual([16]);
    });

    it("reports nothing when the selected day is pressed again", async () => {
        const onChange = vi.fn<(date: Date | undefined) => void>();
        const user = userEvent.setup();

        render(<Picker onChange={onChange} />);

        await user.click(day(15));
        await user.keyboard("{Enter} ");

        expect(onChange).not.toHaveBeenCalled();
        expect(tabStops()).toEqual([15]);
    });

    it("with allowSameDaySelect reports the selected day again when it is pressed", async () => {
        const onChange = vi.fn<(date: Date | undefined) => void>();
        const user = userEvent.setup();

        render(<Picker onChange={onChange} allowSameDaySelect />);

        // A click on the day would select it once already: the day only takes the focus
        act(() => day(15).focus());
        await user.keyboard("{Enter}");

        expect(onChange).toHaveBeenCalledExactlyOnceWith(SELECTED);
    });

    it("warns in development about a pre-selected day outside the range and reports the cleared selection", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const onChange = vi.fn<(date: Date | undefined) => void>();

        // February 15, 2030 stands behind the latest allowed day
        const value = new Date(2030, 1, 15);
        const maxDate = new Date(2030, 0, 20);

        render(<Calendar value={value} minDate={SELECTED} maxDate={maxDate} onChange={onChange} />);

        expect(onChange).toHaveBeenCalledExactlyOnceWith(undefined);
        expect(warn).toHaveBeenCalledExactlyOnceWith(
            `[Calendar] Pre-selected value ${value.toISOString()} is outside the allowed range ` +
                `[${SELECTED.toISOString()}, ${maxDate.toISOString()}]. It will be cleared.`
        );

        warn.mockRestore();
    });
});
