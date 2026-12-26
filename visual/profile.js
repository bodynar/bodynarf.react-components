import { readFileSync } from "node:fs";
export const profile = JSON.parse(readFileSync(new URL("./baseline.json", import.meta.url), "utf8"));
