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
test("reads repeated tables and ignores fenced examples inside Tools", () => {
    const config = [
        "```json",
        '{"mcpServers":{"bbr":{"command":"node"}}}',
        "```",
        "~~~",
        "## Tools",
        "~~~~",
        "##   TOOLS ##"
    ].join("\n");
    const header = "\n| Tool | Args | Response |\n| - | - | - |";
    const table =
        config + header + "\n| one | x | y |\n```ts\n| ignored | x | y |\n````" + header + "\n| two | x | y |";
    expect(parseGuide(table + "\n~~~\n| ignored | x | y |").tools.map(([name]) => name)).toEqual([
        "one",
        "two"
    ]);
    expect(() => parseGuide(config + "\n| Tool | Other arguments | Result |")).toThrow(/separator/);
    expect(() => parseGuide(config + "\n~~~\n| only | x | y |")).toThrow();
    expect(() => parseGuide(table.replace("one", "x".repeat(129)))).toThrow(/line/);
});
