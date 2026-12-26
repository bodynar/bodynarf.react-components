// @vitest-environment jsdom
import { type FC, useState } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import SegmentedControl from "../index";
import { type SegmentedOption } from "../types";

type View = "card" | "list" | "table";

const options: Array<SegmentedOption<View>> = [
    { value: "card", label: "Card" },
    { value: "list", label: "List" },
    { value: "table", label: "Table" }
];

type ControlProps = {
    disabled?: boolean;
    onChange: (value: View) => void;
};

/** The control over three views with "Card" selected; the selection is kept in the state */
const Control: FC<ControlProps> = ({ disabled = false, onChange }) => {
    const [value, setValue] = useState<View>("card");

    const handleChange = (next: View): void => {
        setValue(next);
        onChange(next);
    };

    return <SegmentedControl options={options} value={value} onChange={handleChange} ariaLabel="View" disabled={disabled} />;
};

const group = (): HTMLElement => screen.getByRole("radiogroup", { name: "View" });

const radio = (name: string): HTMLButtonElement => screen.getByRole("radio", { name }) as HTMLButtonElement;

/** The names of the segments that stay in the Tab order */
const tabStops = (): Array<string | null> =>
    within(group())
        .getAllByRole("radio")
        .filter((segment) => segment.tabIndex === 0)
        .map((segment) => segment.getAttribute("aria-label"));

/** `aria-checked` of every segment, in the order of the list */
const checked = (): Array<string | null> =>
    within(group())
        .getAllByRole("radio")
        .map((segment) => segment.getAttribute("aria-checked"));

afterEach(cleanup);

describe("SegmentedControl (interaction)", () => {
    it("is a single Tab stop: Tab lands on the selected segment, the other segments are skipped and the next Tab leaves the group", async () => {
        const user = userEvent.setup();

        render(
            <>
                <Control onChange={vi.fn()} />
                <input aria-label="After" />
            </>
        );

        expect(checked()).toEqual(["true", "false", "false"]);
        expect(tabStops()).toEqual(["Card"]);

        await user.tab();

        expect(document.activeElement).toBe(radio("Card"));

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
    });

    it("moves the focus to the next segment with ArrowRight and selects it; ArrowLeft selects the previous one", async () => {
        const onChange = vi.fn<(value: View) => void>();
        const user = userEvent.setup();

        render(<Control onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}");

        expect(document.activeElement).toBe(radio("List"));
        expect(checked()).toEqual(["false", "true", "false"]);
        expect(tabStops()).toEqual(["List"]);
        expect(onChange).toHaveBeenCalledExactlyOnceWith("list");

        await user.keyboard("{ArrowLeft}");

        expect(document.activeElement).toBe(radio("Card"));
        expect(checked()).toEqual(["true", "false", "false"]);
        expect(onChange).toHaveBeenLastCalledWith("card");
    });

    it("selects the next segment with ArrowDown and the previous one with ArrowUp", async () => {
        const onChange = vi.fn<(value: View) => void>();
        const user = userEvent.setup();

        render(<Control onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowDown}");

        expect(checked()).toEqual(["false", "true", "false"]);
        expect(onChange).toHaveBeenLastCalledWith("list");

        await user.keyboard("{ArrowUp}");

        expect(checked()).toEqual(["true", "false", "false"]);
        expect(onChange).toHaveBeenLastCalledWith("card");
    });

    it("selects the last segment with End and the first one with Home; an arrow beyond the edge keeps the selection and reports nothing", async () => {
        const onChange = vi.fn<(value: View) => void>();
        const user = userEvent.setup();

        render(<Control onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowLeft}");

        expect(checked()).toEqual(["true", "false", "false"]);
        expect(onChange).not.toHaveBeenCalled();

        await user.keyboard("{End}{ArrowRight}");

        expect(document.activeElement).toBe(radio("Table"));
        expect(checked()).toEqual(["false", "false", "true"]);
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenLastCalledWith("table");

        await user.keyboard("{Home}");

        expect(checked()).toEqual(["true", "false", "false"]);
        expect(onChange).toHaveBeenLastCalledWith("card");
    });

    it("skips a disabled segment: the arrow lands on the next enabled one, and the disabled one is no Tab stop", async () => {
        const onChange = vi.fn<(value: View) => void>();
        const user = userEvent.setup();

        render(
            <SegmentedControl
                value="card"
                ariaLabel="View"
                onChange={onChange}
                options={[
                    { value: "card", label: "Card" },
                    { value: "list", label: "List", disabled: true },
                    { value: "table", label: "Table" }
                ]}
            />
        );

        expect(radio("List").disabled).toBe(true);
        expect(tabStops()).toEqual(["Card"]);

        await user.tab();
        await user.keyboard("{ArrowRight}");

        expect(document.activeElement).toBe(radio("Table"));
        expect(onChange).toHaveBeenCalledExactlyOnceWith("table");
    });

    it("selects a clicked segment and reports it once", async () => {
        const onChange = vi.fn<(value: View) => void>();
        const user = userEvent.setup();

        render(<Control onChange={onChange} />);

        await user.click(radio("Table"));

        expect(checked()).toEqual(["false", "false", "true"]);
        expect(tabStops()).toEqual(["Table"]);
        expect(onChange).toHaveBeenCalledExactlyOnceWith("table");
    });

    it("with disabled takes no Tab stop, no click and no key", async () => {
        const onChange = vi.fn<(value: View) => void>();
        const user = userEvent.setup();

        render(
            <>
                <Control disabled onChange={onChange} />
                <input aria-label="After" />
            </>
        );

        expect(tabStops()).toEqual([]);
        expect(radio("Card").disabled).toBe(true);

        await user.click(radio("Card"));
        await user.tab();
        await user.keyboard("{ArrowRight}");

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
        expect(onChange).not.toHaveBeenCalled();
    });
});
