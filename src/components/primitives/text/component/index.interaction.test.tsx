// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Text from "./index";

type ControlledProps = {
    /** Receives every change the field reports */
    onValueChange?: (value: string) => void;
};

/** The field in the controlled mode: the parent keeps the value the field reports */
const ControlledText: FC<ControlledProps> = ({ onValueChange }) => {
    const [value, setValue] = useState("");

    const handleChange = (next: string): void => {
        setValue(next);
        onValueChange?.(next);
    };

    return <Text label={{ caption: "Name" }} value={value} onValueChange={handleChange} />;
};

const field = (): HTMLInputElement => screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;

afterEach(cleanup);

describe("Text (interaction)", () => {
    it("with a label reports the typed text and shows the value the parent keeps", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        render(<ControlledText onValueChange={onValueChange} />);

        await user.type(field(), "abc");

        expect(onValueChange).toHaveBeenCalledTimes(3);
        expect(onValueChange).toHaveBeenLastCalledWith("abc");
        expect(field().value).toBe("abc");
    });

    it("with a label keeps the value of the parent when the parent does not accept the change", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        render(<Text label={{ caption: "Name" }} value="fixed" onValueChange={onValueChange} />);

        await user.type(field(), "x");

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith("fixedx");
        expect(field().value).toBe("fixed");
    });

    it("with a label shows the value the parent sets later", () => {
        const { rerender } = render(<Text label={{ caption: "Name" }} value="first" />);

        rerender(<Text label={{ caption: "Name" }} value="second" />);

        expect(field().value).toBe("second");
    });
});
