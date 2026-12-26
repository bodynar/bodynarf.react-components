import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";
import { extract } from "tar-stream";

// Only npm-pack regular files are needed. Never restore links, owners or archive modes.
export async function unpack(bytes, digest, destination) {
    const actual = createHash("sha256").update(bytes).digest("hex");
    assert.equal(actual, digest, "Archive SHA-256 mismatch");
    const tar = gunzipSync(bytes, { maxOutputLength: 32 * 1024 * 1024 });
    mkdirSync(destination);
    const entries = extract();
    entries.end(tar);
    let count = 0;
    for await (const entry of entries) {
        const { type, name, size } = entry.header;
        const [prefix, ...parts] = name.split("/");
        assert.ok(
            type === "file" && prefix === "package" && parts.length && parts.every((p) => /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(p)),
            "Invalid package entry: " + name
        );
        assert.ok(++count <= 5000 && size <= tar.length, "Invalid archive size");
        const chunks = [];
        for await (const chunk of entry) chunks.push(chunk);
        const data = Buffer.concat(chunks);
        assert.equal(data.length, size);
        const file = join(destination, ...parts);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, data, { flag: "wx", mode: 0o644 });
    }
}
