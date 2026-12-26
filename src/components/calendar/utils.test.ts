import { describe, expect, it } from "vitest";

import { buildDayCells, type DayCell, type FirstDayOfWeek } from "@bbr/components/calendar/utils";

const today = new Date(2026, 0, 10);

const addOneDay = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

const dayNumbers = (cells: DayCell[]): number[] => cells.map((cell) => cell.date.getDate());

describe("buildDayCells", () => {
    const displayDate = new Date(2026, 4, 15);

    it("starts the week on Monday by default", () => {
        const cells = buildDayCells(displayDate, today);

        expect(cells).toHaveLength(35);
        expect(cells[0]?.date).toEqual(new Date(2026, 3, 27));
        expect(cells[cells.length - 1]?.date).toEqual(new Date(2026, 4, 31));
    });

    it("starts the week on Sunday with firstDayOfWeek 0", () => {
        const cells = buildDayCells(displayDate, today, undefined, undefined, undefined, 0);

        expect(cells).toHaveLength(42);
        expect(cells[0]?.date).toEqual(new Date(2026, 3, 26));
        expect(cells[cells.length - 1]?.date).toEqual(new Date(2026, 5, 6));
    });

    it("adds no leading days when the month starts on the first day of the week", () => {
        const february2027 = new Date(2027, 1, 1);

        expect(buildDayCells(february2027, today)[0]?.date).toEqual(new Date(2027, 1, 1));
        expect(buildDayCells(february2027, today, undefined, undefined, undefined, 0)[0]?.date).toEqual(new Date(2027, 0, 31));
    });

    it.each([0, 1] as const)(
        "keeps the rows seven days wide and consecutive when the week starts on day %i",
        (firstDayOfWeek: FirstDayOfWeek) => {
            for (let year = 2025; year <= 2028; year++) {
                for (let month = 0; month < 12; month++) {
                    const firstOfMonth = new Date(year, month, 1);
                    const leading = firstDayOfWeek === 1 ? (firstOfMonth.getDay() + 6) % 7 : firstOfMonth.getDay();
                    const days = new Date(year, month + 1, 0).getDate();
                    const trailing = (7 - ((leading + days) % 7)) % 7;

                    const cells = buildDayCells(firstOfMonth, today, undefined, undefined, undefined, firstDayOfWeek);

                    expect(cells).toHaveLength(leading + days + trailing);
                    expect(cells[0]?.date).toEqual(new Date(year, month, 1 - leading));
                    expect(cells[cells.length - 1]?.date).toEqual(new Date(year, month + 1, trailing));

                    cells.slice(1).forEach((cell, index) => {
                        expect(cell.date).toEqual(addOneDay(cells[index]!.date));
                    });
                }
            }
        }
    );

    it("starts on Sunday when firstDayOfWeek is 0 and on Monday when it is 1", () => {
        const firstOfMonth = new Date(2026, 4, 1);

        expect(firstOfMonth.getDay()).toBe(5);
        expect(buildDayCells(firstOfMonth, today, undefined, undefined, undefined, 0)[0]?.date.getDay()).toBe(0);
        expect(buildDayCells(firstOfMonth, today)[0]?.date.getDay()).toBe(1);
    });

    it("marks the days of the displayed month and pads the grid with the adjacent months", () => {
        const cells = buildDayCells(displayDate, today);

        expect(cells.slice(0, 4).map((cell) => cell.isCurrentMonth)).toEqual([false, false, false, false]);
        expect(dayNumbers(cells.slice(4, 35))).toEqual(Array.from({ length: 31 }, (_, index) => index + 1));
        expect(cells.slice(4, 35).every((cell) => cell.isCurrentMonth)).toBe(true);
    });

    it("marks today only once, whatever time it has", () => {
        const cells = buildDayCells(displayDate, new Date(2026, 4, 15, 13, 45));

        expect(cells.filter((cell) => cell.isToday).map((cell) => cell.date)).toEqual([new Date(2026, 4, 15)]);
    });

    it("marks the selected date only once and selects nothing without it", () => {
        expect(buildDayCells(displayDate, today).some((cell) => cell.isSelected)).toBe(false);

        const cells = buildDayCells(displayDate, today, new Date(2026, 4, 20, 10, 30));

        expect(cells.filter((cell) => cell.isSelected).map((cell) => cell.date)).toEqual([new Date(2026, 4, 20)]);
    });

    it("disables nothing without a range", () => {
        expect(buildDayCells(displayDate, today).some((cell) => cell.isDisabled)).toBe(false);
    });

    it("disables the days outside the range, the days of minDate and maxDate included", () => {
        const minDate = new Date(2026, 4, 10, 15, 30);
        const maxDate = new Date(2026, 4, 20, 23, 59);

        const cells = buildDayCells(displayDate, today, undefined, minDate, maxDate);

        expect(dayNumbers(cells.filter((cell) => !cell.isDisabled))).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
        expect(cells.filter((cell) => cell.isCurrentMonth && cell.isDisabled)).toHaveLength(20);
    });
});
