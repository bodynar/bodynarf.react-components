// Revalidate the recorded experiment locally, without model access.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const records = JSON.parse(readFileSync(new URL("../docs/measurements/mcp.json", import.meta.url), "utf8"));
const version = "2.0.0";
const byId = new Map(records.map((row) => [row.case, row]));
assert.equal(byId.size, records.length, "Duplicate MCP record");
assert.equal(records.length, 8, "Expected two repetitions of four tasks");
let count = 0;
for (const [task, primary] of Object.entries({
    choice: "Progress",
    form: "Text",
    table: "ComplexTable",
    portal: "ModalWrapper"
})) {
    const client = new Client({ name: "bbr-replay", version: "1.0.0" });
    try {
        await client.connect(
            new StdioClientTransport({
                command: process.execPath,
                args: [resolve(import.meta.dirname, "../scripts/mcp.mjs"), "--benchmark", task]
            })
        );
        const digest = async (name, args) => {
            const response = await client.callTool({ name, arguments: { version, ...args } });
            assert.ok(!response.isError, name);
            assert.equal(response.content?.[0]?.type, "text", task + " " + name + " missing text response");
            const text = response.content[0].text;
            const data = JSON.parse(text);
            assert.equal(data.version, version);
            assert.equal(data.schema, 1);
            return { hash: createHash("sha256").update(text).digest("hex"), result: data.result };
        };
        const search = await digest("search_components", { query: "" });
        const examples = new Set();
        for (const { exportName } of search.result)
            examples.add((await digest("get_component_examples", { exportName })).hash);
        for (const repeat of [0, 1]) {
            const id = task + "-" + repeat;
            const tools = byId.get(id)?.tools;
            assert.ok(Array.isArray(tools), "Missing recorded MCP tools for " + id);
            assert.ok(tools.length >= 2 && tools.length <= 5);
            assert.ok(tools.some((t) => t.tool === "search_components"));
            assert.ok(tools.some((t) => t.tool === "get_component_api" && t.export === primary));
            for (const call of tools) {
                if (call.tool === "get_component_examples") {
                    assert.ok(examples.has(call.sha256), id);
                } else if (call.tool === "search_components") {
                    assert.equal(search.hash, call.sha256, id);
                } else {
                    assert.equal(call.tool, "get_component_api");
                    const data = await digest(call.tool, { exportName: call.export });
                    assert.equal(data.result.exportName, call.export);
                    assert.equal(data.hash, call.sha256, id);
                }
                count++;
            }
        }
    } finally {
        await client.close();
    }
}
console.log("Verified recorded MCP responses:", count);
