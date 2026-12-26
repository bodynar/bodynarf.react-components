// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useOverlay, type UseOverlayParams } from "./useOverlay";

const Layer = (props: UseOverlayParams) => {
    const { overlayRef, renderPortal } = useOverlay(props);
    return renderPortal(<div tabIndex={-1} ref={overlayRef} role="dialog" />);
};

afterEach(cleanup);

it("does not promote a lower layer when its scroll lock changes", () => {
    const lower = vi.fn();
    const upper = vi.fn();
    const layers = (lock: boolean) => (
        <>
            <Layer open lockScroll={lock} onKeyDown={lower} />
            <Layer open onKeyDown={upper} />
        </>
    );
    const { rerender } = render(layers(false));
    rerender(layers(true));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(upper).toHaveBeenCalledTimes(1);
    expect(lower).not.toHaveBeenCalled();
});

it("does not return focus until the layer closes", () => {
    const layer = (open: boolean, returnFocus: boolean) => (
        <>
            <button type="button">Open</button>
            <Layer open={open} trapFocus returnFocus={returnFocus} />
        </>
    );
    const { rerender } = render(layer(false, true));
    const trigger = screen.getByText("Open");
    trigger.focus();
    rerender(layer(true, true));
    rerender(layer(true, false));
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
    rerender(layer(true, true));
    rerender(layer(false, true));
    expect(document.activeElement).toBe(trigger);
});
