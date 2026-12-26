// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ElementPosition } from "@bbr/types";

import ColorPicker from "./index";

const red = { red: 255, green: 0, blue: 0 };
const green = { red: 0, green: 255, blue: 0 };

afterEach(cleanup);

describe("ColorPicker (interaction)", () => {
    it("does not report a change on mount and on a re-render with a new handler", () => {
        const onValueChange = vi.fn();
        const { rerender } = render(<ColorPicker value={red} onValueChange={onValueChange} />);

        rerender(<ColorPicker value={green} onValueChange={vi.fn()} />);

        expect(onValueChange).not.toHaveBeenCalled();
    });

    it("reports the color picked in the picker", () => {
        const onValueChange = vi.fn();
        render(<ColorPicker label={{ caption: "Color" }} value={red} onValueChange={onValueChange} />);

        // The dialog of the native picker is not in jsdom: the choice reaches the input as a change of its value
        fireEvent.change(screen.getByLabelText("Color"), { target: { value: "#00ff00" } });

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith(green);
    });

    it("shows the picked color in the swatch of the preview", () => {
        render(<ColorPicker label={{ caption: "Color" }} defaultValue={red} preview={{ position: ElementPosition.Left }} />);

        expect(screen.getByRole("button", { name: "#ff0000" })).toBeDefined();

        // The dialog of the native picker is not in jsdom: the choice reaches the input as a change of its value
        fireEvent.change(screen.getByLabelText("Color"), { target: { value: "#00ff00" } });

        expect(screen.getByRole("button", { name: "#00ff00" })).toBeDefined();
        expect(screen.queryByRole("button", { name: "#ff0000" })).toBeNull();
    });
});
