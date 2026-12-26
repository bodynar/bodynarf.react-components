// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import Calendar from "./calendar";
import DateRangePicker from "./dateRangePicker";
import Multiselect from "./multiselect";
import Dropdown from "./dropdown";
import OtpInput from "./otpInput";

afterEach(cleanup);

const city = Object.freeze({ id: "1", value: "MSK", displayValue: "Moscow", selected: true });

it("omits disabled controls from FormData and restores all six values on re-enable", () => {
    const date = new Date(2026, 0, 2);
    const range = { start: date, end: date };
    const items = [city];
    const onChange = vi.fn();
    const form = (disabled: boolean) => (
        <form aria-label="Profile">
            <Calendar name="date" disabled={disabled} value={date} />
            <DateRangePicker name="range" disabled={disabled} value={range} />
            <Multiselect name="multiple" disabled={disabled} items={items} onChange={onChange} />
            <Dropdown name="single" disabled={disabled} items={items} value={city} />
            <OtpInput name="code" disabled={disabled} value="1234" />
        </form>
    );
    const { rerender } = render(form(false));
    const read = () => Array.from(new FormData(screen.getByRole<HTMLFormElement>("form")).entries()).sort(([a], [b]) => a.localeCompare(b));

    const enabled = read();
    expect(enabled).toEqual([
        ["code", "1234"],
        ["date", "2026-01-02"],
        ["multiple", "1"],
        ["range-end", "2026-01-02"],
        ["range-start", "2026-01-02"],
        ["single", "MSK"]
    ]);
    rerender(form(true));
    expect(read()).toEqual([]);
    rerender(form(false));
    expect(read()).toEqual(enabled);
    expect(onChange).not.toHaveBeenCalled();
});

const trigger = () => screen.getByRole<HTMLButtonElement>("button", { name: "City" });

it("closes Multiselect and prevents edits from the keyboard, list and chips while disabled", () => {
    const onChange = vi.fn();
    const onClear = vi.fn();
    const props = {
        items: [city],
        onChange,
        onClear,
        label: { caption: "City" },
        resultDisplayConfig: { position: "belowLabel" as const, removeLabel: "Remove city" }
    };
    const { rerender } = render(<Multiselect {...props} />);
    fireEvent.click(trigger());
    expect(screen.getByRole("checkbox")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remove city" })).toBeTruthy();

    rerender(<Multiselect {...props} disabled />);
    expect(trigger().disabled).toBe(true);
    fireEvent.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Remove city" })).toBeNull();
    fireEvent.keyDown(trigger(), { key: "Delete" });
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    expect(onChange).not.toHaveBeenCalled();
    expect(onClear).not.toHaveBeenCalled();
    rerender(<Multiselect {...props} />);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenNthCalledWith(1, city, false);
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenNthCalledWith(2, city, true);
    expect(onChange).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(trigger(), { key: "Escape" });
    fireEvent.keyDown(trigger(), { key: "Delete" });
    expect(onClear).toHaveBeenCalledTimes(1);
});

it("keeps Dropdown closed when re-enabled", () => {
    const props = { items: [city], label: { caption: "City" } };
    const { rerender } = render(<Dropdown {...props} />);
    fireEvent.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    rerender(<Dropdown {...props} disabled />);
    expect(trigger().disabled).toBe(true);
    fireEvent.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    rerender(<Dropdown {...props} />);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
});
