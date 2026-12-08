# Environment

Fresh machine setup, from the package root:

```
cd environment
uv sync --frozen
cd ..
PYTHONPATH=../../toolkit environment/.venv/bin/pytest -q -p no:cacheprovider tests
PYTHONPATH=../../toolkit environment/.venv/bin/python scripts/baseline.py
```

`uv sync --frozen` installs exactly the pins in `uv.lock` (pytest 8.4.2 and its two dependencies) into `environment/.venv`. The code itself needs only the Python standard library. The runners import `prt.integrity` from the research toolkit, so `PYTHONPATH` must point at it. Results are written once: rerunning `scripts/baseline.py` or `scripts/dev_power.py` fails if their output file exists, by design.
