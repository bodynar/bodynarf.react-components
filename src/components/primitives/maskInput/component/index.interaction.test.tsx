// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import MaskInput from "./index";

it("does not swallow a later edit that matches the last composition", () => {
    render(<MaskInput mask="99" />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.compositionStart(input);
    fireEvent.compositionEnd(input, { target: { value: "1" } });
    fireEvent.change(input, { target: { value: "12" } });
    fireEvent.change(input, { target: { value: "1" } });
    expect(input.value).toBe("1");
});
