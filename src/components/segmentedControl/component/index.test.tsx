import { type Dispatch, type SetStateAction } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { type SegmentedOption } from "../types";
import SegmentedControl from "./index";

type View = "card" | "list";

const options: SegmentedOption<View>[] = [
    { value: "card", label: "Card" },
    { value: "list", label: "List" }
];

describe("SegmentedControl (server render)", () => {
    it("gives onChange the type of the option values, not `string`", () => {
        // The state of the parent is typed narrower than `string`
        let view: View = "card";

        const setView: Dispatch<SetStateAction<View>> = (action) => {
            view = typeof action === "function" ? action(view) : action;
        };

        const html = renderToString(<SegmentedControl options={options} value={view} onChange={setView} />);

        expect(html).toContain('role="radiogroup"');
        expect(view).toBe("card");

        let card: "card" | undefined;

        // @ts-expect-error `onChange` reports every value of the options, not `card` alone
        const wrong = () => <SegmentedControl options={options} value={view} onChange={(next) => (card = next)} />;

        expect(wrong).toBeTypeOf("function");
        expect(card).toBeUndefined();
    });

    it("falls back to the `string` type", () => {
        let received: string | undefined;

        const html = renderToString(
            <SegmentedControl options={[{ value: "any", label: "Any" }]} value="any" onChange={(next) => (received = next)} />
        );

        expect(received).toBeUndefined();
        expect(html).toContain('aria-checked="true"');
    });

    it("keeps the class hook of a disabled control", () => {
        const html = renderToString(<SegmentedControl options={options} value="list" onChange={() => {}} disabled />);

        expect(html).toContain("bbr-segmented-control--disabled");
        expect(html.match(/disabled="" aria-checked/g)).toHaveLength(2);
    });
});
