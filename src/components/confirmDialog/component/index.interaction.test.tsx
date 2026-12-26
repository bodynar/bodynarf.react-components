// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import ConfirmDialog from "./index";

afterEach(cleanup);

it.each([
    { props: {}, canClose: true },
    { props: { dismissible: false }, canClose: false },
    { props: { isLoading: true, dismissible: true }, canClose: false },
    { props: { cancellable: true }, canClose: false },
    { props: { cancellable: true, dismissible: true }, canClose: true }
])("applies the same dismissal policy to the backdrop and Escape for $props", ({ props, canClose }) => {
    const onCancel = vi.fn();
    render(<ConfirmDialog {...props} visible cancelLabel="Dismiss" onConfirm={vi.fn()} onCancel={onCancel} />);
    const backdrop = document.querySelector(".modal-background");
    if (!backdrop) {
        throw new Error("Missing dialog backdrop");
    }

    expect(backdrop.getAttribute("role")).toBe(canClose ? "button" : null);
    expect(backdrop.getAttribute("aria-label")).toBe(canClose ? "Dismiss" : null);
    expect(backdrop.getAttribute("tabindex")).toBe(canClose ? "0" : null);
    fireEvent.click(backdrop);
    fireEvent.keyDown(backdrop, { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(canClose ? 3 : 0);
});
