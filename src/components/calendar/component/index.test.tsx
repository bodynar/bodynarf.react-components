import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Calendar from "./index";

const SELECTED_DAY = new Date(2026, 3, 10);

const render = (allowSameDaySelect?: boolean): string =>
    renderToString(<Calendar value={SELECTED_DAY} allowSameDaySelect={allowSameDaySelect} />);

const getRootClassName = (html: string): string => html.match(/^<div class="([^"]*)"/)?.[1] ?? "";

const getSelectedDay = (html: string): string | undefined => html.match(/<button[^>]*bbr-calendar__day--selected[^>]*>/)?.[0];

describe("Calendar (server render)", () => {
    describe("allowSameDaySelect", () => {
        it("marks the calendar: the styles react to the hover on the selected day only then", () => {
            expect(getRootClassName(render(true))).toContain("bbr-calendar--same-day-select");
        });

        it("is off by default: nothing marks the calendar", () => {
            expect(getRootClassName(render())).not.toContain("bbr-calendar--same-day-select");
        });

        it("changes nothing in the selected day itself", () => {
            const day = getSelectedDay(render());

            expect(day).toBeDefined();
            expect(day).toContain('aria-selected="true"');
            expect(getSelectedDay(render(true))).toBe(day);
        });
    });
});
