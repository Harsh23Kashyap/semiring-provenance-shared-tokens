# scripts

- `baseline.py`: checks 9 numbers printed in the paper; writes results/baseline/.
- `dev_power.py`: development slice (seeds 0 to 9) used to size the cohort; writes results/dev/.
- `run_experiment.py`: the sealed cohort run; writes results/experiment/ once and refuses to overwrite.
- `analyze.py`: per-n intervals, Spearman trend, permutation p and the verdict; writes results/experiment/analysis.json.

All need `PYTHONPATH=../../toolkit` (they import `prt.integrity` for the seal check and progress log).
