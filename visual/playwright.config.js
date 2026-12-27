import { defineConfig } from "@playwright/test";
import { profile } from "./profile.js";

const host = "127.0.0.1";
const port = 4173;
const baseURL = "http://" + host + ":" + port;
const { locale, timezoneId, colorScheme, deviceScaleFactor } = profile;

export default defineConfig({
    testMatch: ["registry.spec.js", "button.spec.js", "summary.spec.js", "filters.spec.js", "table.spec.js", "courses.spec.js"],
    workers: 1,
    retries: 0,
    reporter: "line",
    snapshotPathTemplate: "{testDir}/snapshots/{projectName}/{arg}{ext}",
    outputDir: "artifacts/results",
    expect: { toHaveScreenshot: { animations: "disabled", caret: "hide", threshold: 0, maxDiffPixels: 0, timeout: 5000 } },
    use: {
        baseURL,
        locale,
        timezoneId,
        colorScheme,
        deviceScaleFactor,
        browserName: "chromium",
        trace: "retain-on-failure"
    },
    projects: profile.bulma.map((version) => ({ name: "bulma-" + version, metadata: { version } })),
    webServer: {
        command: "npm run preview -- --host " + host + " --port " + port + " --strictPort",
        url: baseURL,
        reuseExistingServer: false
    }
});
