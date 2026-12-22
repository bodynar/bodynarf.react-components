// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { DateRange } from "../types";
import DateRangePicker from "./index";

/** The start that opens the calendar on January 2026 */
const START = new Date(2026, 0, 10);

const caption = (date: Date): string => date.toLocaleDateString("en-US");

/** The picker on the owner's state: the reported range is kept in `value`, as an application does it */
const Picker: FC<{ onChange: (range: DateRange) => void }> = ({ onChange }) => {
    const [range, setRange] = useState<DateRange>({ start: START, end: undefined });

    return (
        <DateRangePicker
            value={range}
            asPopover={false}
            onChange={(next) => {
                setRange(next);
                onChange(next);
            }}
        />
    );
};

const day = (date: number): HTMLElement => screen.getByRole("gridcell", { name: String(date) });

const label = (): string | null => document.querySelector(".bbr-date-range-picker__label-text")?.textContent ?? null;

const lastReported = (onChange: ReturnType<typeof vi.fn<(range: DateRange) => void>>): DateRange | undefined => onChange.mock.lastCall?.[0];

afterEach(cleanup);

describe("DateRangePicker (interaction)", () => {
    it("picks a range in one day: the second click on the day of the start makes it the end as well", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn<(range: DateRange) => void>();
        render(<Picker onChange={onChange} />);

        await user.click(day(14));

        expect(day(14).getAttribute("aria-selected")).toBe("true");
        expect(label()).toBe(`${caption(new Date(2026, 0, 14))} → …`);

        await user.click(day(14));

        const range = lastReported(onChange);

        expect(range?.start).toEqual(new Date(2026, 0, 14));
        expect(range?.end).toEqual(new Date(2026, 0, 14));
        expect(label()).toBe(`${caption(new Date(2026, 0, 14))} → ${caption(new Date(2026, 0, 14))}`);
        expect(day(14).getAttribute("aria-selected")).toBe("true");
    });

    it("picks the end before the start in the order of the calendar: the earlier day becomes the start", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn<(range: DateRange) => void>();
        render(<Picker onChange={onChange} />);

        await user.click(day(20));
        await user.click(day(14));

        const range = lastReported(onChange);

        expect(range?.start).toEqual(new Date(2026, 0, 14));
        expect(range?.end).toEqual(new Date(2026, 0, 20));
        expect(label()).toBe(`${caption(new Date(2026, 0, 14))} → ${caption(new Date(2026, 0, 20))}`);

        // The bounds of the range are the selected days, the days next to them are not
        for (const date of [14, 20]) {
            expect(day(date).getAttribute("aria-selected"), String(date)).toBe("true");
        }

        expect(day(13).getAttribute("aria-selected")).toBe("false");
        expect(day(21).getAttribute("aria-selected")).toBe("false");
    });

    it("clears the range with the clear button and drops the button with the range", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn<(range: DateRange) => void>();
        render(<Picker onChange={onChange} />);

        await user.click(day(14));
        await user.click(day(20));
        expect(label()).not.toBe("Select range");

        await user.click(screen.getByRole("button", { name: "Clear range" }));

        expect(onChange).toHaveBeenLastCalledWith({ start: undefined, end: undefined });
        expect(label()).toBe("Select range");
        expect(day(14).getAttribute("aria-selected")).toBe("false");
        expect(screen.queryByRole("button", { name: "Clear range" })).toBeNull();
    });
});
