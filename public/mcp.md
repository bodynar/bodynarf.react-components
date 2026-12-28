# Local documentation MCP server

This read-only server runs alongside the documentation checkout. It uses the generated package catalog, examples, validator and Sandbox link generator. It does not expose a network listener or execute submitted TSX.

## Setup

Use Node.js 24. From the documentation checkout, run `npm ci`, `npx playwright install chromium` and `npm run build`. The build verifies the standalone examples and generates the versioned files under `public/ai`. Repeat the build after changing the documentation or the installed package.

Configure your MCP client to launch Node directly over stdio. Replace the sample path with the absolute path to this checkout. If your client cannot find Node on its PATH, set `command` to the absolute path of the Node executable. No credentials or environment variables are required at runtime.

```json
{
  "mcpServers": {
    "bbr": {
      "command": "node",
      "args": ["/absolute/path/to/site/scripts/mcp.mjs"]
    }
  }
}
```

## Tools

Pass the exact package `version` to every operation, for example `"2.0.0"`. Successful calls return a JSON text block containing `version`, `schema` and `result`. An unsupported version returns a tool error. A validation result can be successful as a tool call and still contain `valid: false`.

| Tool | Other arguments | Result |
| --- | --- | --- |
| `search_components` | `query` | Names, imports, purpose and constraints. An empty query lists the catalog. |
| `get_component_api` | `exportName` | Catalog record with properties, nested parts or hook signatures. Use the actual export, e.g. `Color`. |
| `get_component_examples` | `exportName` | Verified TSX with manifest metadata. An empty list means no verified example is available. |
| `get_usage_pattern` | Optional `id` | List patterns, or read a guide and its standalone TSX, e.g. `directory`. |
| `get_design_tokens` | None | Token names and values from the package stylesheet. |
| `get_migration_guide` | None | The migration guide included with the target package version. |
| `validate_props` | `exportName`, `values` | Required, unknown or incompatible properties, with paths. Review `unchecked` and run TypeScript for runtime values and handlers. |
| `get_preview_url` | `exportName`, optional `scenario` and `values` | Sandbox URL relative to the site origin, applied settings, TSX and unchecked constraints. |

For example, call `get_preview_url` with these arguments.

```json
{
  "version": "2.0.0",
  "exportName": "Button",
  "scenario": "confirm",
  "values": { "caption": "Publish", "rounded": false }
}
```

Only approved Sandbox settings can be shared. Use demo data identifiers for collections. The template supplies callbacks and children. Do not send secrets, personal data or production records to a model or include them in a link.

Run `node --test checks/mcp.test.mjs` after the build to check stdio, all eight tools, invalid inputs and the restricted measurement profile.
