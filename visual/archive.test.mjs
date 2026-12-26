import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import { pack } from "tar-stream";
import { unpack } from "./archive.mjs";

async function fixture(headers, expected) {
    const stream = pack();
    for (const header of headers) stream.entry({ ...header }, header.type ? Buffer.alloc(0) : Buffer.from("ok"));
    stream.finalize();
    const chunks = [];
    for await (const data of stream) chunks.push(data);
    const bytes = gzipSync(Buffer.concat(chunks));
    const target = join(mkdtempSync(join(tmpdir(), "bbr-")), "package");
    await unpack(bytes, expected ?? createHash("sha256").update(bytes).digest("hex"), target);
    return target;
}
const file = { name: "package/components/index.js" };
test("extract regular files", async () => assert.equal(readFileSync(join(await fixture([file]), "components/index.js"), "utf8"), "ok"));
test("reject an untrusted digest before writing", () => assert.rejects(fixture([file], "0".repeat(64)), /SHA-256 mismatch/));
test("never overwrite duplicate paths", () => assert.rejects(fixture([file, file]), { code: "EEXIST" }));
for (const entry of [
    { name: "package/../outside" },
    { name: "/absolute" },
    { name: "package/link", type: "symlink", linkname: "target" },
    { name: "package/link", type: "link", linkname: "target" }
]) {
    test("reject " + (entry.type ?? entry.name), () => assert.rejects(fixture([entry]), /Invalid package entry/));
}
