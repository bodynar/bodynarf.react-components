import { test, expect } from "vitest";
import { parseGuide } from "./guide";
test("only advertises usable configuration and tools", () => {
    const text = [
        "```json",
        '{"mcpServers":{"bbr":{"command":"node"}}}',
        "```",
        "## Tools",
        "| `sample` | None | A \\| B |"
    ].join("\r\n");
    expect(parseGuide(text).tools).toEqual([["sample", "None", "A | B"]]);
    for (const invalid of [
        "",
        text.replace("command", "other"),
        text.replace("None", ""),
        text.replace("## Tools", "")
    ])
        expect(() => parseGuide(invalid)).toThrow();
});
