import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Test the demo against the built library, with one React instance for both projects.
export default defineConfig({
    resolve: {
        alias: {
            "@bodynarf/react.components": fileURLToPath(new URL("../../dist", import.meta.url)),
            react: fileURLToPath(new URL("../../examples/node_modules/react", import.meta.url)),
            "react-dom": fileURLToPath(new URL("../../examples/node_modules/react-dom", import.meta.url))
        }
    },
    test: {
        include: ["audit/router/*.test.jsx"],
        environment: "jsdom",
        setupFiles: ["vitest.setup.ts"]
    }
});
