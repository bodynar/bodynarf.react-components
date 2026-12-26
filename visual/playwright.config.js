import { defineConfig } from "@playwright/test";
import { readFileSync } from "node:fs";

const profile = JSON.parse(readFileSync("baseline.json", "utf8"));
const { locale, timezoneId, colorScheme, deviceScaleFactor } = profile;

export default defineConfig({
    testMatch: "registry.spec.js",
    workers: 1,
    retries: 0,
    reporter: "line",
    snapshotPathTemplate: "{testDir}/snapshots/{projectName}/{arg}{ext}",
    outputDir: "artifacts/results",
    expect: { toHaveScreenshot: { animations: "disabled", caret: "hide", threshold: 0, maxDiffPixels: 0, timeout: 5000 } },
    use: {
        baseURL: "http://127.0.0.1:4173",
        locale,
        timezoneId,
        colorScheme,
        deviceScaleFactor,
        browserName: "chromium",
        trace: "retain-on-failure"
    },
    projects: profile.bulma.map((version) => ({ name: "bulma-" + version, metadata: { version } })),
    webServer: {
        command: "node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort",
        url: "http://127.0.0.1:4173",
        reuseExistingServer: false
    }
});
