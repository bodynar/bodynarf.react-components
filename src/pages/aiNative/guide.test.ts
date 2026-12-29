import { test, expect } from "vitest";
import { parseGuide } from "./guide";
const configuration = '{"mcpServers":{"bbr":{"command":"node"}}}';
const setup = ["```json", configuration, "```"];
test("only advertises usable configuration and tools", () => {
    const text = [...setup, "## Tools", "| `sample` | None | A \\| B |"].join("\r\n");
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
        ...setup,
        "## Tools",
        "| Name | Args | Response |",
        "| - | :- | -: |",
        "| Server.read-all | a\\\\| A \\| B |",
        "```",
        "| code |",
        "```"
    ].join("\n");
    expect(parseGuide(text).tools).toEqual([["Server.read-all", "a\\", "A | B"]]);
    expect(() => parseGuide(text + "\n| only two | columns |")).toThrow(/line 11$/);
});
test("reads repeated tables and ignores fenced examples inside Tools", () => {
    const config = [...setup, "~~~", "## Tools", "~~~~", "##   TOOLS ##"].join("\n");
    const header = "\n| Tool | Args | Response |\n| - | - | - |";
    const table =
        config +
        header +
        "\n| one | x | y |\n```ts\n| ignored | x | y |\n````" +
        header +
        "\n| two | x | y |";
    expect(parseGuide(table + "\n~~~\n| ignored | x | y |").tools).toEqual([
        ["one", "x", "y"],
        ["two", "x", "y"]
    ]);
    expect(() => parseGuide(config + "\n| Tool | Other arguments | Result |")).toThrow(/separator/);
    expect(() => parseGuide(config + "\n~~~\n| only | x | y |")).toThrow();
    const limit = 128;
    expect(parseGuide(table.replace("one", "x".repeat(limit))).tools[0][0]).toHaveLength(limit);
    expect(() => parseGuide(table.replace("one", "x".repeat(limit + 1)))).toThrow(
        /Malformed MCP tool row at line 10$/
    );
});
test("selects configuration by content and preserves inline code in tool cells", () => {
    const body = ["## Tools", "    ```", "    | ignore | x | y |", "| sample | `a|b` | \\`example\\` |"];
    const text = ["~~~json", "{}", "~~~", ...setup, ...body].join("\n");
    const expected = { config: configuration, tools: [["sample", "a|b", "`example`"]] };
    expect(parseGuide(text)).toEqual(expected);
    const reordered = [...body, "## Setup", "| not | a | tool |", ...setup].join("\n");
    expect(parseGuide(reordered)).toEqual(expected);
    expect(() => parseGuide(text + "\n| Tool | Description | Args |")).toThrow(/separator/);
    expect(() => parseGuide(["```json", "{", "```", ...body].join("\n"))).toThrow(/JSON.*line 2$/);
});
test("limits the tool table to its section even when setup follows other headings", () => {
    for (const heading of ["# Appendix", "### Subsection", "## Setup"]) {
        const input = [
            "## Tools",
            "| sample | None | Result |",
            heading,
            "| Unrelated | table |",
            ...setup
        ].join("\n");
        expect(parseGuide(input)).toEqual({ tools: [["sample", "None", "Result"]], config: configuration });
    }
});
test("recognizes indented and repeated Tools sections and rejects duplicate names", () => {
    const text = [
        ...setup,
        "  ## Tools  ",
        "| one | x | y |",
        "   ## Notes ",
        "| ignored | x | y |",
        "## Tools",
        "| two | x | y |"
    ].join("\n");
    expect(parseGuide(text).tools).toEqual([
        ["one", "x", "y"],
        ["two", "x", "y"]
    ]);
    expect(() => parseGuide(text.replace("two", "one"))).toThrow(/Invalid MCP tool list/);
});
