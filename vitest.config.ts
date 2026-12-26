import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
    plugins: [
        // The tests are excluded from the main project, so their own one is named too
        tsconfigPaths({ projects: ["./tsconfig.json", "./tsconfig.test.json"] })
    ],
    test: {
        include: ["src/**/*.test.{ts,tsx}"],
        // The environment stays `node`: a file that needs the DOM asks for it with `// @vitest-environment jsdom`
        setupFiles: ["vitest.setup.ts"]
    }
});
