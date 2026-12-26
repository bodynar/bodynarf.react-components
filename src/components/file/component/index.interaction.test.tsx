// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { FileUploadProps } from "../types";
import FileUpload from "./index";

const LABEL = { caption: "Document" };

const report = new File(["%PDF-1.7"], "report.pdf", { type: "application/pdf" });

const input = (): HTMLInputElement => screen.getByLabelText("Document") as HTMLInputElement;

const clearButton = (): HTMLElement | null => screen.queryByRole("button", { name: "Remove file selection" });

/** The field with the usual props of the tests, `displayFileName` and `fileSelectedCaption` included */
const field = (props: Partial<FileUploadProps>): ReactElement => <FileUpload {...props} label={LABEL} placeholder="Choose a file" />;

afterEach(cleanup);

describe("File (interaction)", () => {
    it("reports the picked file, shows its name with the clear button, and the button drops the file", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn<(file: File | undefined) => void>();
        render(field({ onValueChange }));

        expect(screen.queryByText("report.pdf")).toBeNull();
        expect(clearButton()).toBeNull();

        await user.upload(input(), report);

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith(report);
        expect(screen.getByText("report.pdf")).toBeDefined();
        expect(clearButton()).not.toBeNull();

        await user.click(clearButton()!);

        expect(onValueChange).toHaveBeenLastCalledWith(undefined);
        expect(screen.queryByText("report.pdf")).toBeNull();
        expect(clearButton()).toBeNull();
    });

    it("keeps the placeholder on the button while the name of the file is shown", async () => {
        const user = userEvent.setup();
        render(field({}));

        await user.upload(input(), report);

        expect(screen.getByText("Choose a file")).toBeDefined();
        expect(screen.getByText("report.pdf")).toBeDefined();
    });

    it("reads Replace file on the button while a file is selected and its name is hidden", async () => {
        const user = userEvent.setup();
        render(field({ displayFileName: false }));

        expect(screen.getByText("Choose a file")).toBeDefined();

        await user.upload(input(), report);

        expect(screen.getByText("Replace file")).toBeDefined();
        expect(screen.queryByText("Choose a file")).toBeNull();
        expect(screen.queryByText("report.pdf")).toBeNull();
    });

    it("shows fileSelectedCaption on the button while a file is selected", async () => {
        const user = userEvent.setup();
        render(field({ fileSelectedCaption: "Pick another" }));

        expect(screen.getByText("Choose a file")).toBeDefined();

        await user.upload(input(), report);

        expect(screen.getByText("Pick another")).toBeDefined();
        expect(screen.getByText("report.pdf")).toBeDefined();
    });

    it("hides the clear button while the field is disabled and brings it back with the field", async () => {
        const user = userEvent.setup();
        const { rerender } = render(field({}));

        await user.upload(input(), report);
        expect(clearButton()).not.toBeNull();

        rerender(field({ disabled: true }));

        expect(input().disabled).toBe(true);
        expect(clearButton()).toBeNull();
        expect(screen.getByText("report.pdf")).toBeDefined();

        rerender(field({}));

        expect(input().disabled).toBe(false);
        expect(clearButton()).not.toBeNull();
    });
});
