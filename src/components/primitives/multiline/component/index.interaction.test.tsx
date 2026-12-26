// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Multiline from "./index";

type ControlledProps = {
    /** Receives every change the field reports */
    onValueChange?: (value: string) => void;
};

/** The field in the controlled mode: the parent keeps the value the field reports */
const ControlledMultiline: FC<ControlledProps> = ({ onValueChange }) => {
    const [value, setValue] = useState("");

    const handleChange = (next: string): void => {
        setValue(next);
        onValueChange?.(next);
    };

    return <Multiline label={{ caption: "Comment" }} value={value} onValueChange={handleChange} />;
};

const field = (): HTMLTextAreaElement => screen.getByRole("textbox", { name: "Comment" }) as HTMLTextAreaElement;

afterEach(cleanup);

describe("Multiline (interaction)", () => {
    it("with a label reports the typed text and shows the value the parent keeps", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        render(<ControlledMultiline onValueChange={onValueChange} />);

        await user.type(field(), "a{Enter}b");

        expect(onValueChange).toHaveBeenLastCalledWith("a\nb");
        expect(field().value).toBe("a\nb");
    });

    it("with a label keeps the value of the parent when the parent does not accept the change", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        render(<Multiline label={{ caption: "Comment" }} value="fixed" onValueChange={onValueChange} />);

        await user.type(field(), "x");

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith("fixedx");
        expect(field().value).toBe("fixed");
    });

    it("with a label shows the value the parent sets later", () => {
        const { rerender } = render(<Multiline label={{ caption: "Comment" }} value="first" />);

        rerender(<Multiline label={{ caption: "Comment" }} value="second" />);

        expect(field().value).toBe("second");
    });
});
