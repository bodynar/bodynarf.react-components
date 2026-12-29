// Process prose in the package guides without changing fenced examples or inline code.
export function mapProse(text, transform) {
    let fence = "";
    let prose = "";
    let result = "";
    function flush() {
        if (!prose) return;
        // Only whole runs of the same length can delimit an inline code span.
        const runs = [...prose.matchAll(/`+/g)];
        const next = new Map();
        const closing = [];
        for (let i = runs.length - 1; i >= 0; i--) {
            const size = runs[i][0].length;
            // Escaping applies only to the opener. Backslashes are literal inside code.
            let start = runs[i].index;
            while (start > 0 && prose[start - 1] === "\\") start--;
            const escaped = (runs[i].index - start) % 2;
            closing[i] = next.get(size - escaped);
            next.set(size, i);
        }
        let offset = 0;
        let index = 0;
        while (index < runs.length) {
            const open = runs[index];
            const close = closing[index++];
            if (close === undefined) continue;
            const size = runs[close][0].length;
            // A leading escaped backtick stays in prose. The closing run gives the effective opener width.
            const start = open.index + open[0].length - size;
            const end = runs[close].index + size;
            result += transform(prose.slice(offset, start)) + prose.slice(start, end);
            offset = end;
            index = close + 1;
        }
        result += transform(prose.slice(offset));
        prose = "";
    }
    for (const line of text.split(/(?<=\n)/)) {
        const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
        if (fence) {
            result += line;
            if (marker?.[1].startsWith(fence) && !line.slice(marker[0].length).trim()) fence = "";
        } else if (/^[ \t]*\r?\n$/.test(line)) {
            flush();
            result += line;
        } else if (marker) {
            flush();
            fence = marker[1];
            result += line;
        } else prose += line;
    }
    flush();
    return result;
}
export function normalizeMigrationLinks(text) {
    return mapProse(text, (part) =>
        part
            .replace(/(\]\(\s*<?(?:\.\/)?)migration\.md(?=[#?)>\s])/gi, "$1migration.md")
            .replace(
                /(^ {0,3}\[[^\]\r\n]+\]:[ \t]*(?:\r?\n[ \t]*)?<?(?:\.\/)?)migration\.md(?=[#?>\s]|$)/gim,
                "$1migration.md"
            )
            .replace(/(<a\b[^>]*?\shref\s*=\s*["']?(?:\.\/)?)migration\.md(?=[#?"'\s>])/gi, "$1migration.md")
    );
}
