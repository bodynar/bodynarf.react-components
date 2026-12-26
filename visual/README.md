# Registry visual tests

Use Node.js 22 or 24 and Docker with Linux containers (amd64). From the repository root, build a candidate with `npm run dryrun`, then compare its archive.

```sh
node visual/check.mjs dist/bodynarf-react.components-2.1.0.tgz
```

This runs the same page against two independent Bulma stylesheets. Each case opens a clean browser context. Vite resolves the public imports from the extracted archive. Inter and Bootstrap Icons are local, with the versions fixed in the visual lockfile. The page loads fonts, one Bulma stylesheet and the library, in that order. No theme is enabled. The image build needs npm access. The browser run has no external network.

The environment and archive hash are in `visual/artifacts/environment.json`. On failure, inspect `visual/artifacts/results` for screenshots, pixel differences and traces. Missing references, a mismatched rendering environment or a changed pixel fail comparison. Check the original and the candidate in the same container before attributing a difference to a component.

In GitHub Actions, open the failed CI run and download the `registry-diff-<sha>` artifact within seven days. The comparison uses the archive from the consumer check. CI never calls the update command.

## Baseline maintenance

Only a reviewed original archive may replace the reference images. To reproduce the source, extract the commit in `baseline.json` with `git archive --format=zip` in a fresh directory, run `npm ci` and `npm run dryrun` there and verify the SHA-256, package name and version. Keep this archive separate from the candidate build. Line endings and build tools can change archive bytes. Investigate any mismatch before changing the manifest.

```sh
node visual/check.mjs /path/to/bodynarf-react.components-2.0.0.tgz update
node visual/check.mjs /path/to/bodynarf-react.components-2.0.0.tgz
```

Review the snapshot diff and the rendering profile together. A candidate comparison mounts the references read-only. Do not update them in CI. The browser tests complement the interaction tests in `src`. Animation timing, screen-reader output and the designer's approval are separate checks.
