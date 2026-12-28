/** Read the configuration and operations from the same guide that visitors download. */
export function parseGuide(text: string) {
    const config = text.match(/^```json[ \t]*\r?\n([\s\S]*?)^```/im)?.[1]?.trim();
    if (!config || !JSON.parse(config)?.mcpServers?.bbr?.command) throw Error("Missing MCP configuration");
    const section = text.split(/^## Tools\s*$/m)[1]?.split(/^## /m)[0] ?? "";
    const tools = section
        .split(/\r?\n/)
        .filter((line) => /^\s*\|/.test(line) && !/^\s*\|\s*(?:Tool\s*\||:?-{3,})/.test(line))
        .map((line) => {
            const cells = line
                .trim()
                .slice(1)
                .replace(/\|$/, "")
                .split(/(?<!\\)\|/)
                .map((cell) => cell.trim().replaceAll("\\|", "|").replaceAll("`", ""));
            if (cells.length !== 3 || !/^[a-z][a-z0-9_]*$/.test(cells[0]) || cells.some((cell) => !cell))
                throw Error("Malformed MCP tool row");
            return cells;
        });
    if (!tools.length || new Set(tools.map(([name]) => name)).size !== tools.length)
        throw Error("Invalid MCP tool list");
    return { config, tools };
}
