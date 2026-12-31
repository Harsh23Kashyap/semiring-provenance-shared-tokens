# Proof trees removed by p p-bar = 0 under source-shared provenance tokens

[Study website](https://harsh23kashyap.github.io/semiring-provenance-shared-tokens/)

A study of Erich Grädel and Val Tannen, "Provenance Analysis and Semiring Semantics for First-Order Logic" (arXiv 2412.07986v1). It reproduces the paper's worked example in our own Python code, then measures an effect the paper describes but does not measure.

## Question

In the semiring N[X, X-bar], the quotient p p-bar = 0 drops proof trees that use a fact and its negation together. If provenance tokens are shared per data source (every fact about an edge out of vertex u gets the token s_u) instead of per fact, what share of the proof trees of "no dominant vertex" does the quotient remove, and how does that share change with graph size?

## Finding

On 40 random G(6, 0.5) digraphs without a dominant vertex, the quotient removed a mean 0.826 of the proof trees under source-shared tokens (95% interval 0.809 to 0.843). The share rose with n: 0.646, 0.751, 0.826, 0.884 and 0.912 for n = 4 to 8, 40 graphs each (Spearman rho 0.812 over 200 graphs, one-sided permutation p 0.0001 from 10000 shuffles). Control: with one token pair per fact, the quotient removed 0 proof trees on 80 of 80 graphs (n = 4 and 5). Under the sealed verdict rule the hypothesis is supported. This does not conflict with the paper: its Proposition 11 covers only model-defining interpretations, and source-shared tokens are not one.

Main limit: one sentence, one graph model (G(n, 0.5)), n up to 8 and one sharing scheme. The control ran only for n = 4 and 5.

## What was done

- Reproduced: 9 of 9 numbers printed in the paper (BASELINE_FIDELITY.md), including the 6-monomial polynomial of Fig. 1 and the confidence score 0.54. The authors release no code; src/provenance.py is our implementation.
- Extended and measured: the sealed cohort of PROTOCOL.md (203 graphs drawn, 3 excluded for a dominant vertex, 200 kept). FINDINGS.md and CLAIMS.md give every number with its evidence.
- Application: the website's graph bench lets a reader pick any of the 200 graphs, choose a witness per vertex, see which monomial the quotient strikes, compare the two token schemes and export the proof tree; website/tools/check_export.py rechecks an export.

## Run it

From this folder, with the research toolkit at `../../toolkit`:

```
cd environment && uv sync --frozen && cd ..
PYTHONPATH=../../toolkit environment/.venv/bin/python -B -m pytest -q -p no:cacheprovider tests
PYTHONPATH=../../toolkit python3 -B -m prt check-seal .
python3 -B validate/validate_extension.py --out "$(mktemp -d)/validation.json"
cd website && npm ci && npm run build && npm run check && npm run preview
```

The cohort run writes results/experiment/ once and refuses to overwrite it. To rerun, copy the sealed files into a fresh folder as described in results/rerun.json.

## Evidence labels

Baseline and cohort: actual local execution. Validator: separately implemented local validation. Rerun: clean rerun (rows.json and analysis.json byte-identical). Site: locally QA checked (41 of 41 checks). Deployment: awaiting deployment. Novelty search for earlier measurements of this effect: unrun.

## Licenses and credits

Our code is MIT (LICENSE). The paper is CC BY-NC-ND 4.0 and is cited, not copied. See DATA_AND_LICENSES.md and THIRD_PARTY_NOTICES.md.

Written with AI assistance and checked by hand. This is an independent study, not affiliated with or endorsed by the paper's authors or their institutions.

## Running the scripts from this repository

The scripts import one helper module, prt.integrity (file hashes and run receipts), which is included in vendor/prt/. Run them from the repository root with PYTHONPATH=vendor, for example `PYTHONPATH=vendor python3 -B scripts/<script>.py`. Where a command above sets PYTHONPATH=../../toolkit, use PYTHONPATH=vendor instead.
