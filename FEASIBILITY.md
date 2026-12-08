# Feasibility

Checked 2026-12-06.

- Python: CPython 3.13.14 selected by uv for `environment/.venv` (system python3 is 3.14.6, not used for runs).
- uv 0.11.31 (Homebrew). Install commands used: `cd environment && uv lock && uv sync`.
- Dependencies: pytest 8.4.2 only (with pluggy 1.7.0, pygments 2.21.0 and their pins in `environment/uv.lock`). The implementation in `src/provenance.py` uses the standard library only.
- Inputs: the paper, arXiv 2412.07986v1, PDF sha256 ab022c950745683036b3cf7b41e17a18cadf3a565c68e0663e4c5614b6d2c68a, source bundle sha256 25be583505546f041e16665a7abfc0c49595e21daf4d784f842c9de80f600b33, in the shared cache. No dataset: all structures are defined in the paper or generated from fixed seeds.
- Preflight: `pytest tests` passed 6 of 6 tests in 0.03 s; `scripts/baseline.py` ran in 1.1 s; `scripts/dev_power.py` ran in 0.09 s.
- Compute: CPU only, no GPU, no network at run time. The sealed runner covers 200 eligible graphs; at n = 8 the source-token polynomial has at most 16 distinct tokens, so the run is expected to take seconds (estimate, not measured).
- Disk: under 1 MB of results; the virtual environment is about 10 MB.
