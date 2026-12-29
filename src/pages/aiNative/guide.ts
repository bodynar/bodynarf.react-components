function cellsOf(line: string) {
    const cells: string[] = [];
    let cell = "";
    let ticks = 0;
    for (let i = 1; i < line.length; i++) {
        const current = line[i];
        if (current === "\\" && (line[i + 1] === "|" || line[i + 1] === "\\" || line[i + 1] === "`")) {
            cell += line[++i];
        } else if (current === "`") {
            let count = 1;
            while (line[i + 1] === "`") {
                count++;
                i++;
            }
            if (!ticks) ticks = count;
            else if (ticks === count) ticks = 0;
            else cell += "`".repeat(count);
        } else if (current === "|" && !ticks) {
            cells.push(cell.trim());
            cell = "";
        } else cell += current;
    }
    if (cell) cells.push(cell.trim());
    return cells;
}

/** Read the configuration and operations from the same guide that visitors download. */
export function parseGuide(text: string) {
    let config = "";
    let jsonStart = -1;
    let configError: Error | undefined;
    const tools: string[][] = [];
    let inTools = false;
    let foundTools = false;
    let fence = "";
    const lines = text.split(/\r?\n/);
    for (const [index, raw] of lines.entries()) {
        if (/^(?: {4}| {0,3}\t)/.test(raw)) continue;
        const line = raw.trim();
        if (fence) {
            if (line.startsWith(fence) && /^(`+|~+)$/.test(line)) {
                if (jsonStart >= 0 && !config) {
                    const candidate = lines.slice(jsonStart, index).join("\n").trim();
                    try {
                        const command = JSON.parse(candidate)?.mcpServers?.bbr?.command;
                        if (typeof command === "string" && command.trim()) config = candidate;
                    } catch {
                        configError = new Error("Invalid JSON in MCP guide at line " + (jsonStart + 1));
                    }
                }
                jsonStart = -1;
                fence = "";
            }
            continue;
        }
        const start = line.match(/^(`{3,}|~{3,})/);
        if (start) {
            fence = start[1];
            if (line.slice(fence.length).trim().toLowerCase() === "json") jsonStart = index + 1;
            continue;
        }
        if (/^#{1,6}(?:\s|$)/.test(line)) {
            inTools = /^##\s+tools(?:\s+#+)?$/i.test(line);
            foundTools ||= inTools;
            continue;
        }
        if (!inTools || !line.startsWith("|")) continue;
        const cells = cellsOf(line);
        const separator = (row: string[]) => row.length === 3 && row.every((cell) => /^:?-+:?$/.test(cell));
        if (separator(cells)) continue;
        const next = lines[index + 1]?.trim();
        if (next?.startsWith("|") && separator(cellsOf(next))) continue;
        if (
            /^(?:tool|name)$/i.test(cells[0]) &&
            cells
                .slice(1)
                .some((cell) =>
                    /^(?:other\s+)?(?:args|arguments|input|parameters|result|response|description)$/i.test(cell)
                )
        )
            throw Error("Missing MCP table separator at line " + (index + 1));
        if (cells.length !== 3 || !/^[A-Za-z0-9_.-]{1,128}$/.test(cells[0]) || cells.some((cell) => !cell))
            throw Error("Malformed MCP tool row at line " + (index + 1));
        tools.push(cells);
    }
    if (!config) throw configError ?? new Error("Missing MCP configuration");
    if (!foundTools) throw Error("Missing MCP Tools section");
    if (!tools.length || new Set(tools.map(([name]) => name)).size !== tools.length)
        throw Error("Invalid MCP tool list");
    return { config, tools };
}
