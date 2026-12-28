function cellsOf(line: string) {
    const cells: string[] = [];
    let cell = "";
    for (let i = 1; i < line.length; i++) {
        const current = line[i];
        if (current === "\\" && (line[i + 1] === "|" || line[i + 1] === "\\")) {
            cell += line[++i];
        } else if (current === "|") {
            cells.push(cell.trim());
            cell = "";
        } else if (current !== "`") cell += current;
    }
    if (cell) cells.push(cell.trim());
    return cells;
}

/** Read the configuration and operations from the same guide that visitors download. */
export function parseGuide(text: string) {
    const config = text.match(/^```json[ \t]*\r?\n([\s\S]*?)^```/im)?.[1]?.trim();
    if (!config || !JSON.parse(config)?.mcpServers?.bbr?.command) throw Error("Missing MCP configuration");
    const tools: string[][] = [];
    let inTools = false;
    let fence = "";
    const lines = text.split(/\r?\n/);
    for (const [index, raw] of lines.entries()) {
        const line = raw.trim();
        if (fence) {
            if (line.startsWith(fence) && /^(`+|~+)$/.test(line)) fence = "";
            continue;
        }
        const start = line.match(/^(`{3,}|~{3,})/);
        if (start) {
            fence = start[1];
            continue;
        }
        if (/^##\s/.test(line)) {
            if (inTools) break;
            inTools = /^##\s+tools(?:\s+#+)?$/i.test(line);
            continue;
        }
        if (!inTools || !line.startsWith("|")) continue;
        const cells = cellsOf(line);
        const separator = (row: string[]) => row.length === 3 && row.every((cell) => /^:?-+:?$/.test(cell));
        if (separator(cells)) continue;
        const next = lines[index + 1]?.trim();
        if (next?.startsWith("|") && separator(cellsOf(next))) continue;
        if (
            /^(tool|name)$/i.test(cells[0]) &&
            /^(?:other\s+)?(?:args|arguments|input|parameters)$/i.test(cells[1])
        )
            throw Error("Missing MCP table separator at line " + (index + 1));
        if (cells.length !== 3 || !/^[A-Za-z0-9_.-]{1,128}$/.test(cells[0]) || cells.some((cell) => !cell))
            throw Error("Malformed MCP tool row at line " + (index + 1));
        tools.push(cells);
    }
    if (!inTools) throw Error("Missing MCP Tools section");
    if (!tools.length || new Set(tools.map(([name]) => name)).size !== tools.length)
        throw Error("Invalid MCP tool list");
    return { config, tools };
}
