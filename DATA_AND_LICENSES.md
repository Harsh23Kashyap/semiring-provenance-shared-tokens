# Data and licenses

- Data: synthetic only. Every graph is regenerated from its seed with Python `random.Random(seed)` (rule in PROTOCOL.md). No external dataset is downloaded or shipped.
- Paper: Erich Grädel and Val Tannen, "Provenance Analysis and Semiring Semantics for First-Order Logic", arXiv 2412.07986v1, CC BY-NC-ND 4.0. Cited, not redistributed; no text or figures are copied. The PDF is not in this package.
- Our code (src/, scripts/, tests/, validate/, website/ source): MIT, see LICENSE.
- Python environment: pytest 8.4.2 and its dependencies (MIT), pinned in environment/uv.lock. The research code uses only the standard library.
- Website build: Vite and TypeScript (MIT), installed from npm per website/package-lock.json, not shipped as source.
- Results under results/: produced by our code from synthetic data; MIT with the code.
