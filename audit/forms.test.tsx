import { act, cleanup, fireEvent, render, renderHook, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import Calendar from "../src/components/calendar";
import DateRangePicker from "../src/components/dateRangePicker";
import Multiselect from "../src/components/multiselect";
import Dropdown from "../src/components/dropdown";
import OtpInput from "../src/components/otpInput";
import TimePicker from "../src/components/primitives/timePicker";
import Tabs from "../src/components/tabs";
import { useComplexTable } from "../src/hooks";

afterEach(cleanup);

const date = new Date(2026, 0, 2);
const city = { id: "1", value: "MSK", displayValue: "Moscow", selected: true };
const tabs = [
    { id: "a", caption: "A" },
    { id: "b", caption: "B" }
];

it("F5 excludes disabled controls from FormData", () => {
    const { container } = render(
        <form>
            <Calendar name="date" disabled value={date} />
            <DateRangePicker name="range" disabled value={{ start: date, end: date }} />
            <Multiselect name="multiple" disabled items={[city]} onChange={vi.fn()} />
            <Dropdown name="single" disabled items={[city]} value={city} />
            <OtpInput name="code" disabled value="1234" />
        </form>
    );
    expect(Array.from(new FormData(container.querySelector("form")!).entries())).toEqual([]);
});

it("F6 preserves the agreed form contract: item code without search, visible text with search", () => {
    const { container, rerender } = render(
        <form>
            <Dropdown name="city" items={[city]} value={city} />
        </form>
    );
    const read = () => new FormData(container.querySelector("form")!).get("city");
    expect(read()).toBe("MSK");
    rerender(
        <form>
            <Dropdown name="city" searchable items={[city]} value={city} />
        </form>
    );
    expect(read()).toBe("Moscow");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Mos" } });
    expect(read()).toBe("Mos");
});

it("F7 disables the open list when Multiselect becomes disabled", () => {
    const onChange = vi.fn();
    const props = { items: [city], onChange, label: { caption: "City" } };
    const { rerender } = render(<Multiselect {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "City" }));
    expect(screen.getByRole("checkbox")).toBeTruthy();
    rerender(<Multiselect {...props} disabled />);
    const option = screen.queryByRole("checkbox");
    if (option) fireEvent.click(option);
    expect(onChange).not.toHaveBeenCalled();
});

it("F8 respects min with seconds when the picker shows minutes only", () => {
    const onValueChange = vi.fn();
    render(<TimePicker variant="picker" min="09:30:45" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowDown" });
    fireEvent.click(within(screen.getByRole("listbox", { name: "Hours" })).getByRole("option", { name: "09" }));
    expect(onValueChange).toHaveBeenCalled();
    const time = onValueChange.mock.calls[0]![0];
    expect(time.hours * 3600 + time.minutes * 60 + (time.seconds ?? 0)).toBeGreaterThanOrEqual(34245);
});

it("F9 renders the controlled time in server HTML", () => {
    const html = renderToString(<TimePicker value={{ hours: 12, minutes: 34 }} />);
    const block = document.createElement("div");
    block.innerHTML = html;
    expect(block.querySelector("input")?.value).toBe("12:34");
});

it("N1 ignores a new array containing the same tabs", () => {
    const change = vi.fn();
    const { rerender } = render(<Tabs items={tabs} onActiveItemChange={change} />);
    rerender(<Tabs items={[...tabs]} onActiveItemChange={change} />);
    expect(change).not.toHaveBeenCalled();
});

it("N2 reports one change when the parent confirms a clicked tab", () => {
    const change = vi.fn();
    const { rerender } = render(<Tabs items={tabs} activeId="a" onActiveItemChange={change} />);
    fireEvent.click(screen.getByRole("tab", { name: "B" }));
    rerender(<Tabs items={tabs} activeId="b" onActiveItemChange={change} />);
    expect(change).toHaveBeenCalledTimes(1);
});

it("T5 stops on an invalid total instead of asking for a page with NaN offset", async () => {
    // Reject any unexpected retry so the invalid total cannot start a retry loop.
    const loadPage = vi.fn<() => Promise<number>>().mockResolvedValueOnce(NaN).mockRejectedValue(new Error("stop"));
    const { result } = renderHook(() => useComplexTable({ totalCount: 60, loadPage }));
    await act(async () => {
        result.current.tableProps.onPageChange!(2);
    });
    expect(loadPage).toHaveBeenCalledTimes(1);
});
