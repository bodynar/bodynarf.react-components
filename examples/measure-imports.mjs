import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { build, version } from "vite";

const components = ["ComplexTable", "DataList", "Dropdown", "Search", "Stat", "Tag"];
const names = [...components, "ElementColor"].join(", ");
const pkg = "@bodynarf/react.components";
const inputs = {
    root: `import { ${names} } from "${pkg}";`,
    subpaths: [
        `import { ElementColor } from "${pkg}/types";`,
        ...components.map((name) => `import ${name} from "${pkg}/components/${name[0].toLowerCase() + name.slice(1)}";`)
    ].join("\n")
};

const directories = process.argv.slice(2);
if (!directories.length) throw new Error("Pass one or more built package directories");
console.log("Node", process.version, "Vite", version, "Bytes before and after gzip");
for (const directory of directories) {
    const dist = resolve(directory);
    const manifest = JSON.parse(readFileSync(resolve(dist, "package.json"), "utf8"));
    if (manifest.name !== pkg) throw new Error("Expected a built BBR package");
    for (const [mode, imports] of Object.entries(inputs)) {
        const { output } = await build({
            configFile: false,
            publicDir: false,
            logLevel: "error",
            resolve: { alias: { [pkg]: dist } },
            plugins: [
                {
                    name: "registry-imports",
                    resolveId: (id) => (id === "registry-entry" ? "\0registry-entry" : null),
                    load: (id) => (id === "\0registry-entry" ? imports + "\nglobalThis.registryImports = [" + names + "];" : null)
                }
            ],
            build: {
                target: "es2020",
                write: false,
                minify: "esbuild",
                rollupOptions: {
                    input: "registry-entry",
                    external: /^(?:react|react-dom|@bodynarf\/utils)(?:\/|$)/
                }
            }
        });
        for (const file of output) {
            const bytes = Buffer.from(file.type === "chunk" ? file.code : file.source);
            console.log(manifest.version, mode, file.fileName, bytes.length, gzipSync(bytes).length);
        }
    }
}
