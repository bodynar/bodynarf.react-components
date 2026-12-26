// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import DropzoneIdle from "../components/idle";
import DropzoneAccept from "../components/accept";
import DropzoneReject from "../components/reject";
import Dropzone from "./index";

type DraggedItem = { kind: string; type: string };

/** The data of a drag event: jsdom has no `DataTransfer`, a plain object stands in for it */
const transfer = (items: DraggedItem[] = [], files: File[] = []): { items: DraggedItem[]; files: File[] } => ({ items, files });

/** The zone with the content of every drag state named after the state */
const renderZone = (props: Omit<React.ComponentProps<typeof Dropzone>, "children">): HTMLElement => {
    render(
        <Dropzone {...props}>
            <DropzoneIdle>Idle</DropzoneIdle>
            <DropzoneAccept>Accept</DropzoneAccept>
            <DropzoneReject>Reject</DropzoneReject>
        </Dropzone>
    );

    return screen.getByRole("button");
};

afterEach(cleanup);

describe("Dropzone (interaction)", () => {
    it("does not reject a dragged file when accept names extensions: the name is known only after the drop", () => {
        const zone = renderZone({ accept: ".pdf" });

        // Only the type of a dragged file is known, and a `.pdf` can come with a generic type
        fireEvent.dragEnter(zone, { dataTransfer: transfer([{ kind: "file", type: "application/octet-stream" }]) });

        expect(zone.textContent).toBe("Accept");
    });

    it("shows the reject state for a dragged file that does not match the types in accept", () => {
        const zone = renderZone({ accept: "image/*" });

        fireEvent.dragEnter(zone, { dataTransfer: transfer([{ kind: "file", type: "text/plain" }]) });

        expect(zone.textContent).toBe("Reject");
    });

    it("returns to the idle state when the dragged file leaves the zone", () => {
        const zone = renderZone({ accept: "image/*" });

        fireEvent.dragEnter(zone, { dataTransfer: transfer([{ kind: "file", type: "text/plain" }]) });
        fireEvent.dragLeave(zone, { dataTransfer: transfer() });

        expect(zone.textContent).toBe("Idle");
    });

    it("takes the dropped file by its name when accept names extensions", () => {
        const onValueChange = vi.fn();
        const onReject = vi.fn();
        const zone = renderZone({ accept: ".pdf", onValueChange, onReject });
        const file = new File(["%PDF-1.7"], "report.pdf", { type: "application/octet-stream" });

        fireEvent.drop(zone, { dataTransfer: transfer([], [file]) });

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith([file]);
        expect(onReject).toHaveBeenCalledExactlyOnceWith([]);
        expect(zone.textContent).toBe("Idle");
    });

    it("refuses the dropped file that does not match accept", () => {
        const onValueChange = vi.fn();
        const onReject = vi.fn();
        const zone = renderZone({ accept: ".pdf", onValueChange, onReject });
        const file = new File(["note"], "notes.txt", { type: "text/plain" });

        fireEvent.drop(zone, { dataTransfer: transfer([], [file]) });

        expect(onValueChange).not.toHaveBeenCalled();
        expect(onReject).toHaveBeenCalledExactlyOnceWith([file]);
    });
});

it("reports a rejected file again when picked twice", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onReject = vi.fn();
    renderZone({ accept: ".pdf", onReject });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) {
        throw new Error("Missing file input");
    }
    const file = new File(["a"], "a.txt", { type: "text/plain" });
    await user.upload(input, file);
    await user.upload(input, file);
    expect(onReject).toHaveBeenCalledTimes(2);
});
