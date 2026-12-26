import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempDisposableSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";
import { extract } from "tar-stream";

// Only npm-pack regular files are needed. Never restore links, owners or archive modes.
export async function unpack(bytes, digest, destination) {
    const actual = createHash("sha256").update(bytes).digest("hex");
    assert.equal(actual, digest, "Archive SHA-256 mismatch");
    const tar = gunzipSync(bytes, { maxOutputLength: 32 * 1024 * 1024 });
    assert.ok(!existsSync(destination), "Package directory already exists");
    const staging = mkdtempDisposableSync(destination + ".tmp-");
    try {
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
            assert.ok(++count <= 5000, "Too many package entries");
            assert.ok(size <= tar.length, "Invalid entry size");
            const chunks = [];
            for await (const chunk of entry) chunks.push(chunk);
            const data = Buffer.concat(chunks);
            assert.equal(data.length, size);
            const file = join(staging.path, ...parts);
            mkdirSync(dirname(file), { recursive: true });
            writeFileSync(file, data, { flag: "wx", mode: 0o644 });
        }
        assert.ok(count > 0, "Empty package");
        renameSync(staging.path, destination);
    } finally {
        staging.remove();
    }
}
