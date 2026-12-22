// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import type { LabelConfiguration } from "@bbr/types";
import Text from "@bbr/components/text";
import NumberInput from "@bbr/components/number";
import MaskInput from "@bbr/components/maskInput";
import TimePicker from "@bbr/components/timePicker";

afterEach(cleanup);

const variants = {
    text: (label?: LabelConfiguration, value?: number) => <Text label={label} value={value?.toString()} />,
    number: (label?: LabelConfiguration, value?: number) => <NumberInput label={label} value={value} />,
    mask: (label?: LabelConfiguration, value?: number) => <MaskInput mask="9999" label={label} value={value?.toString()} />
};

for (const [name, field] of Object.entries(variants)) {
    it(`keeps the ${name} input, draft and focus through label changes and clears it after late control`, () => {
        const { container, rerender } = render(field());
        const input = container.querySelector("input")!;
        input.focus();
        fireEvent.change(input, { target: { value: "123" } });

        for (const label of [{ caption: "Field" }, { caption: "Field", horizontal: true }, undefined]) {
            rerender(field(label));
            expect(container.querySelector("input")).toBe(input);
            expect(document.activeElement).toBe(input);
            expect(input.value).toBe("123");
        }

        rerender(field(undefined, 456));
        expect(input.value).toBe("456");
        rerender(field());
        expect(input.value).toBe("");
        fireEvent.change(input, { target: { value: "789" } });
        expect(input.value).toBe("");
    });
}

it("keeps TimePicker controlled after the parent clears a late value", () => {
    const { container, rerender } = render(<TimePicker defaultValue={{ hours: 10, minutes: 0 }} />);
    const input = container.querySelector("input")!;
    rerender(<TimePicker value={{ hours: 11, minutes: 10 }} />);
    expect(input.value).toBe("11:10");
    rerender(<TimePicker value={undefined} />);
    expect(input.value).toBe("");
});
