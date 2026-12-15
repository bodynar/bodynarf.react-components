import { execFileSync, execSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Builds the examples app on top of the current library build and puts the result into the
// `gh-pages` branch, so the public demo is made from the same sources as the package release.
// The first run replaces the demo project that used to live in the branch; it stays in the history.
//
//   npm run demo:build     build into a temporary folder and print where it is
//   npm run demo:publish   the same and push the folder to gh-pages

const push = process.argv.includes("--push");
const base = "/bodynarf.react-components/";

const root = fileURLToPath(new URL("../", import.meta.url));
const examples = join(root, "examples");
const scratch = mkdtempSync(join(tmpdir(), "bbr-demo-"));
const outDir = join(scratch, "site");

const git = (args, cwd = root) =>
    execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

function build() {
    execSync("npm run build", { cwd: root, stdio: "inherit" });

    const vite = createRequire(join(examples, "package.json")).resolve("vite/package.json");

    execFileSync(process.execPath, [
        join(dirname(vite), "bin", "vite.js"),
        "build",
        `--base=${base}`,
        `--outDir=${outDir}`,
        "--emptyOutDir",
    ], { cwd: examples, stdio: "inherit" });
}

function publish() {
    // The tip of the remote branch becomes the parent: the old demo sources stay in its history
    let parent = null;

    try {
        execSync("git fetch origin gh-pages", { cwd: root, stdio: "ignore" });
        parent = git(["rev-parse", "--verify", "--quiet", "FETCH_HEAD"]);
    } catch {
        // No branch on the remote yet: the new commit starts it
    }

    // The artifact of the deploy workflow leaves `.github` out, so the workflow lies with the site files
    cpSync(new URL("./demo-workflow.yml", import.meta.url), join(outDir, ".github", "workflows", "demo.yml"));

    const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;

    // A temporary index: the working tree and its staging area stay as they were
    const options = {
        cwd: outDir,
        env: { ...process.env, GIT_INDEX_FILE: join(scratch, "index") },
        encoding: "utf8",
    };
    // The build output is stored as it was built: no line ending conversion
    const scope = [
        "-c",
        "core.autocrlf=false",
        "--git-dir",
        git(["rev-parse", "--absolute-git-dir"]),
        "--work-tree",
        outDir,
    ];

    execFileSync("git", [...scope, "add", "-A", "--", "."], options);

    const treeId = execFileSync("git", [...scope, "write-tree"], options).trim();
    const commit = execFileSync("git", [
        ...scope,
        "commit-tree",
        treeId,
        ...(parent ? ["-p", parent] : []),
        "-m",
        `Demo of ${version}`,
    ], options).trim();

    execSync(`git push origin ${commit}:refs/heads/gh-pages`, { cwd: root, stdio: "inherit" });
}

let failed = false;

try {
    build();
    publishIfAsked();
} catch (error) {
    failed = true;

    // The command already printed its own output; a stack trace would only hide it
    if (typeof error.status === "number") {
        console.error(`\n${error.message}`);
        process.exitCode = 1;
    } else {
        throw error;
    }
} finally {
    // The folder is needed only for the preview of a successful build
    if (push || failed) {
        rmSync(scratch, { recursive: true, force: true, maxRetries: 3 });
    }
}

function publishIfAsked() {
    if (push) {
        publish();

        return;
    }

    const files = readdirSync(outDir, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile());

    console.log(`\nDemo is built in ${outDir}`);
    console.log(`${files.length} files, ${(files.reduce((sum, file) => sum + statSync(join(file.parentPath, file.name)).size, 0) / 1024 / 1024).toFixed(1)} MB`);
    console.log(`Preview from the examples folder: npx vite preview --base=${base} --outDir="${outDir}"`);
}
