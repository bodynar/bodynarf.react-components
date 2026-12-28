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
    expect(parseGuide(text.replace("`sample`", "sample")).tools).toEqual([["sample", "None", "A | B"]]);
    expect(parseGuide(text).tools).toEqual([["sample", "None", "A | B"]]);
    for (const invalid of [
        "",
        text.replace("command", "other"),
        text + "\n| sample | None | B |",
        text + "\n| bad row |",
        text.replace("None", ""),
        text.replace("## Tools", "")
    ])
        expect(() => parseGuide(invalid)).toThrow();
});
test("handles short table separators, fenced snippets and escaped pipes", () => {
    const text = [
        "```json",
        '{"mcpServers":{"bbr":{"command":"node"}}}',
        "```",
        "## Tools",
        "| Name | Args | Response |",
        "| - | :- | -: |",
        "| Server.read-all | a\\\\| A \\| B |",
        "```",
        "| code |",
        "```"
    ].join("\n");
    expect(parseGuide(text).tools).toEqual([["Server.read-all", "a\\", "A | B"]]);
    expect(() => parseGuide(text + "\n| only two | columns |")).toThrow(/line 11/);
});
