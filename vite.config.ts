import { defineConfig } from "vite";

import react from "@vitejs/plugin-react-swc";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
	plugins: [
		react(),
		tsconfigPaths(),
	],
	build: {
		sourcemap: true,
        rollupOptions: { input: ["index.html", "preview.html"] },
	},
	base: "/bodynarf.react-components/",
});
