// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import CheckBox from "./index";

it("keeps a controlled mixed state when the parent declines the edit", () => {
    const { rerender } = render(<CheckBox checked={false} indeterminate />);
    const input = screen.getByRole("checkbox") as HTMLInputElement;
    fireEvent.click(input);
    expect(input.indeterminate).toBe(true);
    rerender(<CheckBox checked={false} indeterminate={false} />);
    expect(input.indeterminate).toBe(false);
});
