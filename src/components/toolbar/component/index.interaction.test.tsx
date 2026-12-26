// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";

import Toolbar from "./index";

afterEach(cleanup);

it("navigates a toolbar inside a dialog and leaves nested popups alone", async () => {
    const user = userEvent.setup();
    render(
        <div role="dialog">
            <Toolbar ariaLabel="Tools">
                <div hidden>
                    <button type="button">Hidden</button>
                </div>
                <button type="button">First</button>
                <div role="menu">
                    <button type="button">Nested</button>
                </div>
                <button type="button">Last</button>
            </Toolbar>
        </div>
    );
    const first = screen.getByText("First");
    const last = screen.getByText("Last");
    const nested = screen.getByText("Nested");
    expect(first.tabIndex).toBe(0);
    expect(last.tabIndex).toBe(-1);
    expect(nested.tabIndex).toBe(0);
    await user.click(first);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(last);
    await user.click(nested);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(nested);
});
