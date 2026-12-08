# Protocol: proof trees removed by p p-bar = 0 under source-shared tokens

## Status at registration

UNRUN; locally frozen on 2026-12-06 by `prt seal`. Baseline (9 of 9 checks within tolerance) and the development slice (seeds 0 to 9) ran before the seal; the cohort below has not been generated.

## Question

When provenance tokens are shared per data source rather than per fact, as in the variant of Section 4.2 of Gradel and Tannen (arXiv 2412.07986v1), what share of the model-checking proof trees of "no dominant vertex" does the quotient p p-bar = 0 of N[X, X-bar] remove, and how does it change with model size?

## Hypothesis

H (from IDEAS.md): on G(n, 0.5) digraphs without a dominant vertex, under source-shared tokens the quotient removes more than half of all proof trees at n = 6, the share rises with n over n = 4 to 8, and under per-fact tokens it removes exactly 0.

## Data

Synthetic. Directed graphs on n vertices without self-loops, each ordered pair an edge independently with probability 0.5, drawn with Python `random.Random(seed)` in `src/provenance.py::random_digraph`. No external data.

## Evaluation cohort

Rule fixed now: for each n in {4, 5, 6, 7, 8}, seeds 100000 + 1000 n, 100000 + 1000 n + 1, and so on, until 40 graphs without a dominant vertex are found (200 graphs in total). Graphs with a dominant vertex (some k_x = 0, so phi is false and there is no proof) are logged as exclusions and not replaced by any other rule. Development slice used before the seal: seeds 0 to 9 at n = 4, 5 and 6 (results/dev/dev_power.json; results/exposure-ledger.md).

## Methods

For each graph, `scripts/run_experiment.py` evaluates the NNF sentence forall x exists y (x != y and (not Exy or Eyx)) in N[X, X-bar] under two interpretations that track every edge fact: per-fact tokens (e_uv / e_uv-bar, model-defining) and source-shared tokens (s_u / s_u-bar for every fact about an edge out of u). It records the raw proof-tree count prod_x k_x, the coefficient sum after the quotient, and the removed share 1 - kept / raw. Mechanism check (n at most 5, 80 graphs): with per-fact tokens, the polynomial with the quotient equals the one without it, has exactly prod_x k_x monomials, and every coefficient is 1.

## Control

The per-fact (model-defining) interpretation on the same graph. It carries the same facts, so it is equally informed; only the token granularity differs. Its predicted removed share is exactly 0.

## Primary endpoint

Mean removed share at n = 6 under source-shared tokens, with a normal 95% interval. Target: interval wholly above 0.5, half-width at most 0.02.

## Analysis plan

- Independent unit: one graph. No clustering (each graph has its own seed).
- Precision floor: 95% half-width at most 0.02 at n = 6. Development slice at n = 6: mean 0.824, sd 0.056 over 10 graphs, so 31 graphs would reach 0.02; 40 graphs reach it for any sd up to 0.064, 15% above the development value. 40 is used for each n.
- Discriminating power (development slice, one calculation): the development mean at n = 6 sits 0.32 above the 0.5 threshold, 16 times the 0.02 half-width; the mean difference between n = 4 (0.644, sd 0.204, 9 graphs) and n = 6 is 0.18, against a standard error near 0.034 at 40 graphs per size. The design can resolve both the level and the ordering, so no design change was needed.
- Trend: Spearman rank correlation between n and removed share over the 200 graphs, one-sided permutation p-value with 10000 shuffles, `random.Random(0)`.
- Verdict rule (`scripts/analyze.py`): implementation failure if any control share is above 0 or any mechanism check fails; inconclusive if the n = 6 half-width exceeds 0.02; supported if the n = 6 interval is wholly above 0.5 and rho > 0 with p < 0.05; refuted if the interval is wholly at or below 0.5; otherwise inconclusive.
- No discordant-pair floor or equivalence margin applies: the outcome per graph is a deterministic count, not a paired binary outcome.
- Seeds: listed above; all quantities are deterministic given the seed.

## Secondary measures

Per n: mean, sd and interval of the removed share; number of exclusions; distinct monomials and maximum coefficient under source-shared tokens (coefficients above 1 show proofs merging into one monomial, which Proposition 11 rules out only for model-defining interpretations).

## Costs

CPU only, expected under one minute for the runner and the analysis together (estimate). No network, no credentials.

## Rerun tolerance

Exact: a clean rerun must give identical rows.json counts and an identical analysis.json (the permutation test uses a fixed seed).

## Failure handling

Runners stop if the seal check fails and refuse to write into an existing results/experiment/. A crash keeps progress.jsonl; a corrected run goes in a new directory under an AMENDMENT-1.md that states the change. An implementation-failure verdict is reported as such, not tuned away.

## Validation scope

Validated: the evaluator reproduces the paper's Fig. 1 polynomial, 0.54, P, explanations, the variant's 3 printed terms and 2^n (BASELINE_FIDELITY.md); the source-token kept count matches an independent brute-force enumeration on 18 small graphs (tests/test_provenance.py). Not validated: anything beyond one sentence, G(n, 0.5) graphs and n up to 8; per-fact mechanism checks only up to n = 5.

## Unrun

- The extension itself: `cd <workspace>/toolkit && python3 -m prt heavy -- bash -c "cd . && PYTHONPATH=../../toolkit environment/.venv/bin/python scripts/run_experiment.py && PYTHONPATH=../../toolkit environment/.venv/bin/python scripts/analyze.py"`
- Novelty search for prior measurements of the quotient under shared tokens (quick depth).
