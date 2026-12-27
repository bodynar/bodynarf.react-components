// @vitest-environment jsdom
import { type FC, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import { ButtonStyle, ElementSize } from "@bbr/types";

import Button from "./index";

afterEach(cleanup);

it("hydrates themed and unthemed controls in place and keeps the icon button's name", async () => {
    const click = vi.fn();
    const controls = (theme?: string) => (
        <div data-bbr-theme={theme}>
            <Button caption="Save" />
            <Button icon={{ name: "plus" }} ariaLabel="Create" style={ButtonStyle.Dark} size={ElementSize.Small} onClick={click} />
            <Button caption="Locked" static />
            <Button caption="Disabled" disabled />
        </div>
    );

    const root = document.body.appendChild(document.createElement("div"));
    root.innerHTML = renderToString(controls("light"));
    const original = screen.getByRole("button", { name: "Create" });
    const { rerender } = render(controls("light"), { container: root, hydrate: true });
    const user = userEvent.setup();

    expect(screen.getByRole("button", { name: "Save" }).className).toBe("bbr-button button is-primary");
    expect(original.className).toBe("bbr-button button is-dark is-small bbr-button--icon-only");
    expect(screen.getByRole("button", { name: "Locked" }).matches(":disabled.is-static.bbr-button--locked")).toBe(true);
    expect(screen.getByRole("button", { name: "Disabled" }).matches(":disabled:not(.bbr-button--locked)")).toBe(true);

    original.focus();
    for (const theme of ["dark", undefined]) {
        rerender(controls(theme));
        expect(screen.getByRole("button", { name: "Create" })).toBe(original);
        expect(document.activeElement).toBe(original);
    }
    await user.keyboard("{Enter}");
    expect(click).toHaveBeenCalledTimes(1);
});

it.each([undefined, "light", "dark"])("submits once until the pending action is released (theme: %s)", async (theme) => {
    const submit = vi.fn();
    const Form: FC = () => {
        const [busy, setBusy] = useState(false);
        return (
            <form
                data-bbr-theme={theme}
                onSubmit={(event) => {
                    event.preventDefault();
                    submit();
                    setBusy(true);
                }}
            >
                <input aria-label="Subject" />
                <Button type="submit" caption="Send" isLoading={busy} />
                <Button caption="Release" onClick={() => setBusy(false)} />
            </form>
        );
    };
    const user = userEvent.setup();
    render(<Form />);
    const send = screen.getByRole("button", { name: "Send" });
    await user.click(send);
    expect(send.matches(":disabled.is-loading.bbr-button--locked")).toBe(true);
    expect(send.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("button", { name: "Send" })).toBe(send);
    await user.click(send);
    const input = screen.getByRole("textbox", { name: "Subject" });
    input.focus();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Release" }));
    input.focus();
    await user.keyboard("{Enter}");
    expect(submit).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Release" }));
    expect(send.getAttribute("aria-busy")).toBeNull();
    send.focus();
    await user.keyboard("{Enter}");
    expect(submit).toHaveBeenCalledTimes(2);
});
