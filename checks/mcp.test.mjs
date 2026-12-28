import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { validateProps } from "../scripts/validate-props.mjs";
import { preview } from "../scripts/preview.mjs";
const read = (path) => readFileSync(path, "utf8");
const { version } = JSON.parse(read("public/api-metadata.json"));
const base = "public/ai/" + version + "/";
const catalog = JSON.parse(read(base + "catalog.json"));
async function connect(t, ...args) {
    const client = new Client({ name: "bbr-test", version: "1.0.0" });
    t.after(() => client.close());
    await client.connect(
        new StdioClientTransport({
            command: process.execPath,
            args: [resolve("scripts/mcp.mjs"), ...args],
            cwd: resolve("checks")
        })
    );
    const call = async (name, args = {}, { failure = false } = {}) => {
        const result = await client.callTool({ name, arguments: { version, ...args } });
        assert.equal(result.content?.[0]?.type, "text", name);
        const text = result.content[0].text;
        assert.equal(Boolean(result.isError), failure, text.slice(0, 200));
        if (failure) return text;
        const message = JSON.parse(text);
        assert.equal(message.version, version);
        assert.equal(message.schema, catalog.schema);
        return message.result;
    };
    return { call, names: (await client.listTools()).tools.map((t) => t.name) };
}

test("all eight MCP tools use generated files, validators and version checks over stdio", async (t) => {
    const { call, names } = await connect(t);
    const button = { exportName: "Button" };
    const requests = {
        search_components: { query: "Button" },
        get_component_api: button,
        get_component_examples: button,
        get_usage_pattern: { id: "directory" },
        get_design_tokens: {},
        get_migration_guide: {},
        validate_props: { ...button, values: { unknown: 1 } },
        get_preview_url: { ...button, scenario: "confirm", values: { rounded: false } }
    };
    assert.deepEqual(names.sort(), Object.keys(requests).sort());
    for (const [name, args] of Object.entries(requests)) {
        assert.match(await call(name, { ...args, version: "0.0.0" }, { failure: true }), /Unknown version/);
    }
    assert.ok((await call("search_components", { query: "butToN" })).some((e) => e.exportName === "Button"));
    for (const exportName of ["Button", "ComplexTable", "useComplexTable", "ModalWrapper"]) {
        const expected = catalog.entries.find((e) => e.exportName === exportName);
        assert.ok(expected, exportName + " missing from catalog");
        assert.deepEqual(await call("get_component_api", { exportName }), expected);
    }
    const examples = JSON.parse(read(base + "examples/index.json"));
    for (const example of examples)
        assert.deepEqual(await call("get_component_examples", { exportName: example.exportName }), [
            { ...example, source: read(base + example.path) }
        ]);
    const { patterns } = JSON.parse(read(base + "patterns/index.json"));
    // JSON omits undefined on the wire. Explicit null must also fail.
    await call("get_usage_pattern", { version: null }, { failure: true });
    await call("get_usage_pattern", { version: undefined }, { failure: true });
    assert.deepEqual(await call("get_usage_pattern"), patterns);
    for (const item of patterns)
        assert.deepEqual(await call("get_usage_pattern", { id: item.id }), {
            ...item,
            markdown: read(base + "patterns/" + item.id + ".md"),
            source: read(base + "patterns/" + item.id + ".tsx")
        });
    assert.deepEqual(await call("get_design_tokens"), JSON.parse(read(base + "tokens.json")));
    assert.equal(await call("get_migration_guide"), read(base + "migration.md"));
    for (const values of [{ unknown: 1 }, { caption: "Save" }])
        assert.deepEqual(
            await call("validate_props", { ...button, values }),
            validateProps(version, "Button", values)
        );
    assert.deepEqual(
        await call("get_preview_url", requests.get_preview_url),
        preview({ version, ...requests.get_preview_url })
    );
    const error = await call(
        "get_preview_url",
        { ...button, values: { caption: "personal note" } },
        { failure: true }
    );
    assert.match(error, /cannot be shared/);
    assert.doesNotMatch(error, /personal note/);
    assert.match(
        await call("get_preview_url", { ...button, scenario: "unknown" }, { failure: true }),
        /Unknown scenario/
    );
    await call("get_usage_pattern", { id: "../migration" }, { failure: true });
    await call("search_components", { version: "../2.0.0", query: "" }, { failure: true });
    await call("validate_props", { ...button, values: { caption: "a".repeat(17000) } }, { failure: true });
    await call("get_component_api", { exportName: "Unknown" }, { failure: true });
});
test("measurement profile discloses only task documentation", async (t) => {
    for (const [task, exports] of Object.entries({
        choice: ["Progress", "CircularMeter"],
        form: ["Button", "Text"],
        table: ["ComplexTable", "useComplexTable"],
        portal: ["Button", "ModalWrapper"]
    })) {
        const { names, call } = await connect(t, "--benchmark", task);
        assert.deepEqual(names.sort(), [
            "get_component_api",
            "get_component_examples",
            "search_components",
            "validate_props"
        ]);
        assert.deepEqual(
            (await call("search_components", { query: "" })).map((e) => e.exportName).sort(),
            [...exports].sort()
        );
        for (const exportName of exports) {
            assert.equal((await call("get_component_api", { exportName })).exportName, exportName);
            const examples = await call("get_component_examples", { exportName });
            assert.ok(
                Array.isArray(examples) &&
                    examples.every((x) => typeof x.source === "string" && typeof x.id === "string")
            );
        }
        await call("get_component_api", { exportName: "Password" }, { failure: true });
        await call("get_component_examples", { exportName: "Password" }, { failure: true });
        await call("validate_props", { exportName: "Password", values: {} }, { failure: true });
        if (task === "form") {
            const values = { caption: "Save" };
            assert.deepEqual(
                await call("validate_props", { exportName: "Button", values }),
                validateProps(version, "Button", values)
            );
        }
    }
});
