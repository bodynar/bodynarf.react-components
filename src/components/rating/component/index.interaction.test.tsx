// @vitest-environment jsdom
import { type FC, type ReactElement, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import Rating from "../index";

type ControlProps = {
    /** Value at the mount */
    value?: number;
    max?: number;
    allowHalf?: boolean;
    onChange: (value: number) => void;
};

/** The rating with its value in the state of the owner, as it is used in a form */
const Control: FC<ControlProps> = ({ value: initial = 0, max, allowHalf, onChange }) => {
    const [value, setValue] = useState<number>(initial);

    const handleChange = (next: number): void => {
        setValue(next);
        onChange(next);
    };

    return <Rating value={value} max={max} allowHalf={allowHalf} onChange={handleChange} />;
};

const slider = (): HTMLElement => screen.getByRole("slider");

/** `aria-valuenow` of the rating: what the screen readers are told */
const shownValue = (): string | null => slider().getAttribute("aria-valuenow");

/** The star number `number` of the row: the stars are a mouse target only, hidden from the screen readers */
const star = (root: HTMLElement, number: number): HTMLElement => {
    const element = root.querySelectorAll<HTMLElement>(".bbr-rating__star")[number - 1];
    if (!element) throw new Error(`Missing star ${number}`);
    return element;
};

const fullStars = (root: HTMLElement): number => root.querySelectorAll(".bbr-rating__star--full").length;

/** The rating followed by a field: Tab must reach the field at once when the rating takes no focus */
const renderBeforeField = (rating: ReactElement): ReturnType<typeof render> =>
    render(
        <>
            {rating}
            <input aria-label="After" />
        </>
    );

afterEach(cleanup);

describe("Rating (interaction)", () => {
    it("previews, dismisses and selects half stars with the pointer", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const { container } = render(<Control allowHalf onChange={onChange} />);
        const half = container.querySelectorAll<HTMLElement>(".bbr-rating__half-trigger")[1];
        if (!half) throw new Error("Missing half-star target");
        await user.hover(half);
        expect(star(container, 2).classList.contains("bbr-rating__star--half")).toBe(true);
        expect(shownValue()).toBe("0");
        await user.unhover(half);
        expect(star(container, 2).classList.contains("bbr-rating__star--half")).toBe(false);
        await user.click(half);
        expect(onChange).toHaveBeenCalledExactlyOnceWith(1.5);
        await user.click(star(container, 2));
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith(2);
    });

    it("leaves browser shortcuts alone", () => {
        const onChange = vi.fn();
        render(<Rating value={3} onChange={onChange} />);
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            expect(fireEvent.keyDown(slider(), { key: "ArrowLeft", [modifier]: true })).toBe(true);
        }
        expect(onChange).not.toHaveBeenCalled();
    });

    it("drops the hover preview when its star disappears", async () => {
        const onChange = vi.fn();
        const { container, rerender } = render(<Rating value={1} onChange={onChange} />);
        await userEvent.setup().hover(star(container, 5));
        expect(fullStars(container)).toBe(5);
        rerender(<Rating value={1} max={3} onChange={onChange} />);
        expect(fullStars(container)).toBe(1);
    });

    it("uses the displayed step for the accessible value, arrows and clearing", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const { container, rerender } = render(<Rating value={3.7} onChange={onChange} />);
        expect(shownValue()).toBe("3");
        await user.tab();
        await user.keyboard("{ArrowRight}");
        expect(onChange).toHaveBeenCalledExactlyOnceWith(4);
        await user.click(star(container, 3));
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith(0);
        rerender(<Rating allowHalf value={3.7} onChange={onChange} />);
        expect(shownValue()).toBe("3.5");
        rerender(<Rating max={1001} onChange={onChange} />);
        expect(slider().getAttribute("aria-valuemax")).toBe("5");
        expect(container.querySelectorAll(".bbr-rating__star")).toHaveLength(5);
    });

    it("keeps the stars, keyboard and accessible range in sync", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const { container, rerender } = render(<Rating max={3} value={9} onChange={onChange} />);
        expect(screen.getByRole("slider", { name: "Rating" })).toBe(slider());
        expect(shownValue()).toBe("3");
        expect(fullStars(container)).toBe(3);
        await user.tab();
        await user.keyboard("{ArrowUp}");
        expect(onChange).not.toHaveBeenCalled();
        await user.keyboard("{ArrowDown}");
        expect(onChange).toHaveBeenCalledExactlyOnceWith(2);

        rerender(<Rating max={2.5} value={-1} title="Service" onChange={onChange} />);
        expect(screen.getByRole("slider", { name: "Service" })).toBe(slider());
        expect(slider().getAttribute("aria-valuemax")).toBe("2");
        expect(shownValue()).toBe("0");
        rerender(<Rating max={Infinity} value={NaN} onChange={onChange} />);
        expect(slider().getAttribute("aria-valuemax")).toBe("5");
        expect(shownValue()).toBe("0");
    });

    it("drops the hover preview when interaction is disabled", async () => {
        const user = userEvent.setup();
        const { container, rerender } = render(<Rating value={1} onChange={vi.fn()} />);
        await user.hover(star(container, 4));
        expect(fullStars(container)).toBe(4);
        rerender(<Rating readonly value={1} onChange={vi.fn()} />);
        expect(fullStars(container)).toBe(1);
        rerender(<Rating value={1} onChange={vi.fn()} />);
        expect(fullStars(container)).toBe(1);
    });

    it("takes the Tab stop while the value can change and names the value to the screen readers", async () => {
        const user = userEvent.setup();

        renderBeforeField(<Control value={2} onChange={vi.fn()} />);

        expect(shownValue()).toBe("2");
        expect(slider().getAttribute("aria-readonly")).toBe("false");
        expect(slider().getAttribute("aria-valuemin")).toBe("0");
        expect(slider().getAttribute("aria-valuemax")).toBe("5");
        expect(slider().getAttribute("aria-valuetext")).toBe("2 / 5");

        await user.tab();

        expect(document.activeElement).toBe(slider());
    });

    it("raises the value on ArrowUp and on ArrowRight, reports it, and aria-valuenow follows", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        render(<Control value={2} onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowUp}");

        expect(onChange).toHaveBeenCalledExactlyOnceWith(3);
        expect(shownValue()).toBe("3");

        await user.keyboard("{ArrowRight}");

        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith(4);
        expect(shownValue()).toBe("4");
    });

    it("lowers the value on ArrowDown and on ArrowLeft, reports it, and aria-valuenow follows", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        render(<Control value={3} onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowDown}");

        expect(onChange).toHaveBeenCalledExactlyOnceWith(2);
        expect(shownValue()).toBe("2");

        await user.keyboard("{ArrowLeft}");

        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith(1);
        expect(shownValue()).toBe("1");
    });

    it("sets the maximum on End and the minimum on Home", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        render(<Control value={3} onChange={onChange} />);

        await user.tab();
        await user.keyboard("{End}");

        expect(onChange).toHaveBeenCalledExactlyOnceWith(5);
        expect(shownValue()).toBe("5");

        await user.keyboard("{Home}");

        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith(0);
        expect(shownValue()).toBe("0");
    });

    it("moves by half a star with allowHalf", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        render(<Control value={2} allowHalf onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}");

        expect(onChange).toHaveBeenCalledExactlyOnceWith(2.5);
        expect(shownValue()).toBe("2.5");

        await user.keyboard("{ArrowUp}");

        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith(3);
    });

    it("keeps the maximum on ArrowUp, on ArrowRight and on End, and reports nothing", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        render(<Control value={5} onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowUp}{ArrowRight}{End}");

        expect(onChange).not.toHaveBeenCalled();
        expect(shownValue()).toBe("5");
    });

    it("keeps zero on ArrowDown, on ArrowLeft and on Home, and reports nothing", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        render(<Control value={0} onChange={onChange} />);

        await user.tab();
        await user.keyboard("{ArrowDown}{ArrowLeft}{Home}");

        expect(onChange).not.toHaveBeenCalled();
        expect(shownValue()).toBe("0");
    });

    it("leaves the Tab order and keeps the value on the arrows and on a click without onChange", async () => {
        const user = userEvent.setup();

        const { container } = renderBeforeField(<Rating value={3} />);

        expect(slider().getAttribute("aria-readonly")).toBe("true");
        expect(slider().hasAttribute("tabindex")).toBe(false);

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));

        // The element takes no focus, so the keys are sent to it directly
        fireEvent.keyDown(slider(), { key: "ArrowUp" });
        fireEvent.keyDown(slider(), { key: "End" });

        await user.click(star(container, 4));

        expect(shownValue()).toBe("3");
    });

    it("leaves the Tab order and keeps the value on the arrows and on a click with readonly, reporting nothing", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        const { container } = renderBeforeField(<Rating value={3} onChange={onChange} readonly />);

        expect(slider().getAttribute("aria-readonly")).toBe("true");
        expect(slider().hasAttribute("tabindex")).toBe(false);

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));

        fireEvent.keyDown(slider(), { key: "ArrowUp" });
        await user.click(star(container, 4));

        expect(onChange).not.toHaveBeenCalled();
        expect(shownValue()).toBe("3");
    });

    it("calls onChange with the clicked star, and aria-valuenow follows", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        const { container } = render(<Control value={0} onChange={onChange} />);

        await user.click(star(container, 4));

        expect(onChange).toHaveBeenCalledExactlyOnceWith(4);
        expect(shownValue()).toBe("4");
        expect(fullStars(container)).toBe(4);
    });

    it("clears the value on a click on the star of the current value", async () => {
        const onChange = vi.fn<(value: number) => void>();
        const user = userEvent.setup();

        const { container } = render(<Control value={3} onChange={onChange} />);

        await user.click(star(container, 3));

        expect(onChange).toHaveBeenCalledExactlyOnceWith(0);
        expect(shownValue()).toBe("0");
        expect(fullStars(container)).toBe(0);
    });

    it("lights the stars up to the one under the cursor and returns to the value when the cursor leaves", async () => {
        const user = userEvent.setup();

        const { container } = render(<Control value={2} onChange={vi.fn()} />);

        expect(fullStars(container)).toBe(2);

        await user.hover(star(container, 4));

        expect(fullStars(container)).toBe(4);
        expect(shownValue()).toBe("2");

        await user.unhover(star(container, 4));

        expect(fullStars(container)).toBe(2);
    });
});

it("shows the keyboard value even while the pointer stays over another star", async () => {
    const user = userEvent.setup();
    const { container } = render(<Control value={1} onChange={vi.fn()} />);

    await user.tab();
    await user.hover(star(container, 4));
    expect(fullStars(container)).toBe(4);

    await user.keyboard("{ArrowRight}");
    expect(shownValue()).toBe("2");
    expect(fullStars(container)).toBe(2);
});
