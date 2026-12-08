# validate

`validate_extension.py`: independent validator. It imports nothing from src/ or scripts/, regenerates all 203 graphs from the seed rule, recomputes every row and the analysis (relative tolerance 1e-12), checks the seal hashes and runs 8 planted corruptions. It never overwrites a record, so pass a fresh path:
`python3 -B validate/validate_extension.py --out "$(mktemp -d)/validation.json"` (expected: exit 0, `passed: true`).
