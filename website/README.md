# website

Static site (Vite and TypeScript) with one application view, the graph bench, and one chart of removed share by n.

- `npm ci`, then `npm run build` (runs build/project_data.py, which regenerates each graph from its seed and asserts its counts against results/experiment/rows.json, then writes dist/).
- `npm run check`: build/check_projection.py compares the projected data with claims.json and rows.json.
- `npm run preview`: serves dist/ on 127.0.0.1.
- `tools/check_export.py <export.json>`: rechecks an exported proof tree against the seed rule.
- Base path: set `SITE_BASE` before building (default `./`).
