import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";

import Checkbox from "@bbr/components/primitives/checkbox";
import Dropdown from "@bbr/components/dropdown";
import { ValidationStatus } from "@bbr/types";
import Search from "./index";

it.each(["byTyping", "byButton"] as const)("names the %s input and clear button without submitting the form", (searchType) => {
    const html = renderToString(
        <div data-bbr-theme="dark">
            <Search caption="Find courses" searchType={searchType} onSearch={vi.fn()} clearable defaultValue="Design" />
        </div>
    );
    expect(html).toContain('aria-label="Find courses"');
    expect(html).toContain('placeholder="Find courses"');
    expect(html).toContain('aria-label="Clear"');
    const buttons = html.match(/<button\b[^>]*>/g) ?? [];
    expect(buttons).toHaveLength(searchType === "byTyping" ? 1 : 2);
    for (const button of buttons) expect(button).toContain('type="button"');
});

it.each([true, false])("retains field message links (invalid: %s)", (invalid) => {
    const messages = invalid
        ? { validationState: { status: ValidationStatus.Invalid, messages: ["Invalid choice"] } }
        : { hint: { content: "Select a status" } };
    const html = renderToString(
        <div data-bbr-theme="light">
            <Dropdown {...messages} id="status" label={{ caption: "Status" }} items={[]} />
            <Checkbox {...messages} id="only" label={{ caption: "Selected only" }} />
        </div>
    );
    for (const id of ["status", "only"]) {
        expect(html).toContain('for="' + id + '"');
        const field = html.match(/<(?:button|input)\b[^>]*>/g)?.find((tag) => tag.includes('id="' + id + '"'));
        expect(field).toContain('aria-describedby="' + id + '-hint"');
        expect(field?.includes('aria-invalid="true"')).toBe(invalid);
        expect(html).toContain('id="' + id + '-hint"');
    }
    expect(html.split(invalid ? "Invalid choice" : "Select a status")).toHaveLength(3);
});
