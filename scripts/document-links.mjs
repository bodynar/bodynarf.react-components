// Process prose in the package guides without changing fenced examples or inline code.
export function mapProse(text, transform) {
    let fence = "";
    let prose = "";
    let result = "";
    function flush() {
        if (!prose) return;
        const spans = /(`+)(?!`)[\s\S]*?\1(?!`)/g;
        let offset = 0;
        for (const match of prose.matchAll(spans)) {
            result += transform(prose.slice(offset, match.index)) + match[0];
            offset = match.index + match[0].length;
        }
        result += transform(prose.slice(offset));
        prose = "";
    }
    for (const line of text.split(/(?<=\n)/)) {
        const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
        if (fence) {
            result += line;
            if (marker?.[1].startsWith(fence) && !line.slice(marker[0].length).trim()) fence = "";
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
