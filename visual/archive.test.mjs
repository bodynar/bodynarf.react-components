import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempDisposableSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { gzipSync } from "node:zlib";
import { pack } from "tar-stream";
import { unpack } from "./archive.mjs";

const tmp = mkdtempDisposableSync(join(tmpdir(), "bbr-"));
after(() => tmp.remove());
let serial = 0;
async function fixture(headers, expected) {
    const stream = pack();
    for (const header of headers) stream.entry({ ...header }, !header.type || header.type === "file" ? Buffer.from("ok") : Buffer.alloc(0));
    stream.finalize();
    const chunks = [];
    for await (const data of stream) chunks.push(data);
    const bytes = gzipSync(Buffer.concat(chunks));
    const target = join(tmp.path, "package-" + serial++);
    try {
        await unpack(bytes, expected ?? createHash("sha256").update(bytes).digest("hex"), target);
    } catch (error) {
        assert.equal(existsSync(target), false, "Unexpected partial output");
        throw error;
    }
    return target;
}
const file = { name: "package/components/index.js" };
test("extract regular files", async () => assert.equal(readFileSync(join(await fixture([file]), "components/index.js"), "utf8"), "ok"));
test("reject an untrusted digest before writing", () => assert.rejects(fixture([file], "0".repeat(64)), /SHA-256 mismatch/));
test("never overwrite duplicate paths", () => assert.rejects(fixture([file, file]), { code: "EEXIST" }));
for (const entry of [
    { name: "package/../outside" },
    { name: "package/a/../b" },
    { name: "package/.hidden" },
    { name: "package/dir/", type: "directory" },
    { name: "/absolute" },
    { name: "package/link", type: "symlink", linkname: "target" },
    { name: "package/link", type: "link", linkname: "target" }
]) {
    test("reject " + (entry.type ?? entry.name), () => assert.rejects(fixture([file, entry]), /Invalid package entry/));
}
