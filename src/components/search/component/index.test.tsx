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
    expect(html.match(/type="button"/g)).toHaveLength(searchType === "byTyping" ? 1 : 2);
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
        expect(html).toContain('aria-describedby="' + id + '-hint"');
        expect(html).toContain('id="' + id + '-hint"');
    }
    expect(html.split('aria-invalid="true"')).toHaveLength(invalid ? 3 : 1);
    expect(html.split(invalid ? "Invalid choice" : "Select a status")).toHaveLength(3);
});
