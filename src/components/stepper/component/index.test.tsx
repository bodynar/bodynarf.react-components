import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { StepItem } from "../types";
import Stepper from "./index";

const steps: StepItem[] = [
    { id: "first", title: "First" },
    { id: "second", title: "Second" },
    { id: "third", title: "Third" }
];

type Props = React.ComponentProps<typeof Stepper>;

/** The props without the given ones, variant by variant: a plain `Omit` merges the variants into one and loses the props a variant lacks */
type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type RenderProps = Without<Props, "steps" | "currentStep">;

const render = (props: RenderProps) => renderToString(<Stepper {...props} steps={steps} currentStep="second" />);

/** Classes of the root element */
const rootClasses = (html: string): string[] => html.match(/^<div[^>]*class="([^"]*)"/)?.[1]?.split(" ") ?? [];

describe("Stepper (server render)", () => {
    it("marks the steps before the current one as completed and the rest as upcoming", () => {
        const statuses = Array.from(render({}).matchAll(/bbr-stepper-step is-(completed|current|upcoming)/g), ([, status]) => status);

        expect(statuses).toEqual(["completed", "current", "upcoming"]);
    });

    it("reports the current step alone", () => {
        expect(render({}).match(/aria-current="step"/g)).toHaveLength(1);
    });

    it("sets the class of the vertical layout on the `default` variant and the class of the panel on `panel`", () => {
        expect(rootClasses(render({ vertical: true }))).toContain("is-vertical");
        expect(rootClasses(render({ variant: "default", vertical: true }))).toContain("is-vertical");

        expect(rootClasses(render({ variant: "panel" }))).toContain("bbr-stepper--panel");
        expect(rootClasses(render({ variant: "panel" }))).not.toContain("is-vertical");
    });

    it("does not accept `vertical` together with `variant` set as `panel`", () => {
        // @ts-expect-error `vertical` is not a prop of the panel variant: its steps stand in a row
        render({ vertical: true, variant: "panel" });

        const variant = Math.random() > 0.5 ? "default" : "panel";

        render({ variant });
        // @ts-expect-error the variant is chosen at runtime, so `vertical` cannot be allowed either
        render({ vertical: true, variant });
    });
});
