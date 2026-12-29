# Registry visual tests

Use Node.js 22 or 24 and Docker with Linux containers (amd64). Build a trusted candidate locally from the repository root. Save its digest at build time. For a transferred archive, get the digest separately from the trusted build job. Computing a digest on an untrusted download does not establish its origin.

```sh
npm run dryrun
version=$(node -p "require('./package.json').version")
archive="dist/bodynarf-react.components-${version}.tgz"
digest=$(sha256sum "$archive" | cut -d " " -f 1)
node visual/check.mjs "$archive" "$digest"
```

The host launches Docker. Inside the pinned image, `pwuser` installs the locked tools, runs the archive tests and launches the browser. The image includes Chromium. The runner checks SHA-256 before extraction and verifies the package name and version before building the page. Only regular files under `package/` are accepted. Use paths without commas, quotes or equals signs. On Linux the mounted output directory must be writable by the container user (UID 1001).

This runs the same page against two independent Bulma stylesheets. Each case opens a clean browser context. Vite resolves the public imports from the extracted archive. Inter and Bootstrap Icons are local, with the versions fixed in the visual lockfile. The page normally loads fonts, one Bulma stylesheet and the library, in that order. The partial Dropdown tests also load Bulma last to check both stylesheet orders. The registry comparisons run without a theme. The separate Button test loads the example from `examples/src/button/themes` through a named Docker build context (BuildKit required). It writes `button-<version>.json` and `button-<version>.png` to the diagnostic directory. The original archive records the starting values. The candidate must also pass the interaction, contrast and partial-theme checks. Compare the `before` and `plainFocus` entries across the two runs for each Bulma version. The image build needs npm access. The browser run has no external network.

The summary and filter tests use the examples under `examples/src/stat/themes` and `examples/src/search/themes` as additional named build contexts. For each Bulma version compare the separate `summary-<version>-<width>-original.png` images and the first entries of the summary JSON arrays. The `controls-<version>.json` and `filters-<version>.json` reports include initial styles at 1280 and 320 CSS px respectively. Compare `before[0]` with the original package. The contrast thresholds apply to the neutral themes on the candidate. Keep screen-reader checks separate from the browser accessibility tree.

The observed environment (`observed`), expected profile (`profile`) and archive hash (`sha256`) are in `visual/artifacts/run-*/output/environment.json`. On failure, inspect `results/` in the printed output directory for screenshots, pixel differences and traces. Missing references, a mismatched rendering environment or a changed pixel fail comparison. Check the original and the candidate in the same container before attributing a difference to a component.

In GitHub Actions, open the failed CI run and download the `registry-diff-<run-id>-<attempt>` artifact within seven days. The comparison uses the archive from the consumer check. CI never calls the update command.

## Baseline maintenance

Only a reviewed original archive may replace the reference images. For byte-for-byte reproduction use Windows, Node.js 24.12.0 and npm 11.12.1 as recorded under `build` in the profile. The Linux browser container renders that archive. CI only builds the current candidate and checks its own digest. To reproduce the source, extract the commit in `baseline.json` with `git archive --format=zip` in a fresh directory, run `npm ci` and `npm run dryrun` there and verify the SHA-256, package name and version. Keep this archive separate from the candidate build. Line endings and build tools can change archive bytes. Investigate any mismatch before changing the manifest.

```sh
node visual/check.mjs /path/to/bodynarf-react.components-2.0.0.tgz update
node visual/check.mjs /path/to/bodynarf-react.components-2.0.0.tgz baseline
```

Updates run in a staging directory. After a successful run the previous set is retained under the run directory as `previous-snapshots`. Review the snapshot diff and the rendering profile together. A candidate comparison mounts the references read-only. Do not update them in CI. The browser tests complement the interaction tests in `src`. Animation timing, screen-reader output and the designer's approval are separate checks.

The table suite uses `examples/src/complexTable/themes` as a named build context. Each run writes the unthemed row heights to `geometry-<version>-<variant>.json`. Compare the arrays across archives. On 2.0.0, enabling the theme must leave both tables unchanged. On the candidate, removing it restores the original geometry after checking the sort targets. On 2.1, the result and theme scenarios also write `table-<version>-<width>.png` and matching JSON files at 320, 390 and 1280 CSS px. The JSON reports row heights and contrast at rest and over selected and striped rows. The 2.0 reference run omits scenarios that require the new result contract or theme. Keep NVDA speech checks separate.

The candidate-only course registry suite mounts `examples/src/registry` from a separate BuildKit context. It covers both sources, delayed responses, keyboard focus, selection, the two summary scopes and theme removal. At 320, 390, 680, 681 and 1280 CSS px, it saves `registry-<version>-Local-<width>-<theme>.png` for the neutral themes. These diagnostic images are separate from the unthemed references. Use `node --test visual/catalog.test.mjs` at the repository root with Node 22.18+ to verify pagination, response validation and the generated role values.
