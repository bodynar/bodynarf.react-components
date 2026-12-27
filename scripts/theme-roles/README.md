# Local theme check

Run from the root of the repository. This internal example uses plain JSON and system fonts. It is not a package export.

| File | Purpose | Expected result |
| --- | --- | --- |
| `docs/ideas/edops/roles.json` | Reviewed manifest and sole allowlist for targets, sources, types and mobile mappings | 45 targets in each mode, six mobile overrides per mode at widths up to and including 680 CSS px |
| `scripts/theme-roles/neutral.json` | Open test dictionary covering color, size, radius, motion and font | Light primary background #2453a4, dark #a7ceff, mobile action font 600 14px/20px sans-serif |
| `scripts/theme-roles/corrections.json` | Explicit opt-in argument for tests only | Light primary background #193d79, all other declarations unchanged |

Each dictionary key is a source name. Its record contains a `kind` and per-mode strings in `values`, `references` or both. Each mode (light, dark) must resolve. A reference names another record of the same kind. A supplied literal must match the resolved string exactly. The optional alias is informational. Additional dictionary entries may provide reference values but cannot add targets. Font sources use the same format on mobile. No selector, path or URL comes from the dictionary.

## Reproduce the open check

Use Node.js 22.15+ or 24, npm and Docker with Linux containers. Prepare the pinned image before disconnecting. From a checkout with dependencies installed, run the following commands.

```sh
docker pull node@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400
node scripts/check-registry-roles.mjs
node scripts/theme-roles/generate.mjs scripts/theme-roles/neutral.json
node scripts/theme-roles/check-offline.mjs
npx vitest run src/themeRoles.test.ts
npm run dryrun
```

The generator writes a complete sheet to stdout on success. A failure returns a nonzero exit code and a diagnostic on stderr. Compare the output against the table above. Expect two scoped blocks followed by a single inclusive max-width rule. At 680.5 and 681 CSS px the action font returns to 600 16px/24px sans-serif. Only apply the sheet inside the example, with `data-bbr-theme="light"` or `data-bbr-theme="dark"` on the container.

The offline check first blocks six probes for fetch, a package, a local module from the wrong parent, a direct builtin lookup, DNS and UDP modules. Each denial is reported immediately to the parent process, even if the caller catches its exception. The pinned container runs Node with read access to /app and no permissions for child processes or workers. It then compares raw bytes from two fresh containers without network access. Only the entry point may load the generator, and only the generator may load the converter. Both use only `node:fs`. Adding a dependency requires reviewing the import list. Only the required scripts, dictionary and manifest are mounted read-only. This is a regression check on trusted local code. Never run untrusted JavaScript as part of conversion. The package check inspects the tar listing and exports before the consumer test.

## Consumer archive update

1. In the consumer's private workspace, record the approved archive version and checksum. Compare the new version and checksum with the release supplied by the designer. On a mismatch report both expected and received versions and stop. Keep the last working sheet.
2. Compare the archive's names, kinds, per-mode references, literals, mobile links and breakpoint with the approved inventory. Review any added or removed entries, changed types or new breakpoint before updating the mapping. Keep the local allowlist independent of incoming data.
3. Adapt the reviewed JSON to the dictionary shape above. Use the same command with the candidate dictionary path. Only the neutral grammar is supported here, including system sans-serif fonts. Handle brand assets and custom fonts separately in the consumer. Never check them into this repository.
4. Save stdout to a **new candidate file**. On failure discard that file. Check the first error code and JSON Pointer, fix the source, then repeat. Compare each mode and mobile block to the last approved sheet. Preserve source colors. Document contrast checks, exceptions and designer approval separately.
5. Test the candidate alongside an unthemed instance, check both themes either side of the breakpoint, and replace the working sheet only after review. Keep the previous version for rollback.

The open fixtures exercise conversion and verification. They cannot establish the provenance or acceptance of a private archive.
