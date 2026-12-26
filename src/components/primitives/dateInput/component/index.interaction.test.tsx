// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import DateInput from "./index";

afterEach(cleanup);

const first = new Date(2030, 0, 15);
const second = new Date(2030, 0, 16);

for (const source of ["keyboard", "calendar"]) {
    it(`submits only the date accepted by the parent after a ${source} edit`, () => {
        const change = vi.fn();
        const form = (value: Date) => (
            <form>
                <DateInput name="date" value={value} onValueChange={change} />
            </form>
        );
        const { container, rerender } = render(form(first));
        const input = screen.getByRole("textbox") as HTMLInputElement;
        const submitted = () => new FormData(container.querySelector("form")!).get("date");

        if (source === "keyboard") {
            fireEvent.change(input, { target: { value: "16.01.2030" } });
        } else {
            fireEvent.keyDown(input, { key: "ArrowDown" });
            fireEvent.click(screen.getByRole("gridcell", { name: "16" }));
        }

        expect(change).toHaveBeenCalledWith(second);
        fireEvent.blur(input);
        expect(input.value).toBe("15.01.2030");
        expect(submitted()).toBe(input.value);
        rerender(form(second));
        expect(input.value).toBe("16.01.2030");
        expect(submitted()).toBe(input.value);
    });
}

it("preserves partial input on an equivalent value and drops it on a format change", () => {
    const { rerender } = render(<DateInput value={first} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "1" } });
    rerender(<DateInput value={new Date(first)} />);
    expect(input.value).toBe("1");
    rerender(<DateInput value={first} format="MM/dd/yyyy" />);
    expect(input.value).toBe("01/15/2030");
});

it("reformats a local edit without restoring the initial date", () => {
    const { rerender } = render(<DateInput defaultValue={first} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "16.01.2030" } });
    rerender(<DateInput defaultValue={first} format="MM/dd/yyyy" />);
    expect(input.value).toBe("01/16/2030");
    fireEvent.change(input, { target: { value: "02/31/2030" } });
    fireEvent.blur(input);
    expect(input.value).toBe("01/16/2030");
});
