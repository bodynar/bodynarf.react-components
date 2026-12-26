// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import Stepper from "./index";

const steps = [
    { id: "first", title: "First", clickable: false },
    { id: "second", title: "Second" }
];

afterEach(cleanup);

it("activates only actionable steps by keyboard and pointer", async () => {
    const user = userEvent.setup();
    const onStepClick = vi.fn();
    const { rerender } = render(<Stepper clickable steps={steps} currentStep="first" onStepClick={onStepClick} />);
    const button = screen.getByRole("button");
    await user.tab();
    expect(document.activeElement).toBe(button);
    await user.keyboard("{Enter} ");
    await user.click(button);
    await user.click(screen.getByText("First"));
    expect(onStepClick.mock.calls).toEqual([
        [steps[1], 1],
        [steps[1], 1],
        [steps[1], 1]
    ]);

    rerender(<Stepper steps={steps} currentStep="first" onStepClick={onStepClick} />);
    expect(screen.queryByRole("button")).toBeNull();
    await user.click(screen.getByText("Second"));
    expect(onStepClick).toHaveBeenCalledTimes(3);

    rerender(<Stepper clickable steps={steps} currentStep="first" />);
    expect(screen.queryByRole("button")).toBeNull();
});
