// Run from the repository root with the library and examples installed and the library built.
import { gzipSync } from "node:zlib";
import { resolve } from "node:path";
import { build } from "../examples/node_modules/vite/dist/node/index.js";

const entries = {
    react: "",
    button: 'import {Button} from "lib";',
    form: 'import {Button, Text} from "lib";',
    deep: 'import Button from "lib/components/button"; import Text from "lib/components/primitives/text";',
    table: 'import {ComplexTable} from "lib";',
    styles: 'import "bulma/css/bulma.min.css"; import "bootstrap-icons/font/bootstrap-icons.css"; import {Button, Text} from "lib";'
};

const results = [];
for (const [name, imports] of Object.entries(entries)) {
    const page =
        name === "react"
            ? 'h("div",null,"Demo")'
            : name === "button"
              ? 'h(Button,{caption:"OK"})'
              : name === "table"
                ? 'h(ComplexTable,{items:[],headings:[],noItemsCaption:"Empty"})'
                : 'h("form",null,h(Text,{name:"name"}),h(Button,{caption:"OK"}))';
    const entry = resolve("audit/virtual-entry.js").replaceAll("\\", "/");
    const output = await build({
        configFile: false,
        logLevel: "error",
        resolve: { alias: { lib: resolve("dist") } },
        plugins: [
            {
                name: "sample",
                resolveId(id) {
                    if (id === entry) return entry;
                },
                load(id) {
                    if (id === entry)
                        return (
                            imports +
                            'import {createElement as h} from "react";import {createRoot} from "react-dom/client";createRoot(document.getElementById("app")).render(' +
                            page +
                            ");"
                        );
                }
            }
        ],
        build: { write: false, rollupOptions: { input: entry } }
    });
    const row = { name, jsGzip: 0, cssGzip: 0, fonts: {} };
    for (const file of output.output) {
        if (file.type === "chunk") row.jsGzip += gzipSync(file.code).length;
        else if (file.fileName.endsWith(".css")) row.cssGzip += gzipSync(file.source).length;
        else row.fonts[file.fileName] = file.source.length;
    }
    results.push(row);
}
console.log(JSON.stringify(results, null, 2));
