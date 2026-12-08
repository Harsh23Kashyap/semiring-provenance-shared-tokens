# Claims

Every sentence and number for the site or the email, with its evidence. Labels follow the package standard.

## C1

On 40 random 6-vertex digraphs without a dominant vertex, the quotient p p-bar = 0 removed a mean 0.826 of the proof trees of "no dominant vertex" under source-shared tokens (95% interval 0.809 to 0.843).

- Label: actual local execution
- Evidence: results/experiment/analysis.json#/per_n/6/mean, results/experiment/analysis.json#/per_n/6/ci95, results/extension-validation.json#/passed
- Display values: 40, 6, 0.826, 95, 0.809, 0.843

## C2

The removed share rose with model size: means 0.646, 0.751, 0.826, 0.884 and 0.912 for n = 4 to 8, 40 graphs each (Spearman rho 0.812 over 200 graphs, one-sided permutation p 0.0001 from 10000 shuffles).

- Label: actual local execution
- Evidence: results/experiment/analysis.json#/per_n, results/experiment/analysis.json#/spearman_rho, results/experiment/analysis.json#/perm_p_one_sided
- Display values: 0.646, 0.751, 0.826, 0.884, 0.912, 4, 8, 40, 0.812, 200, 0.0001, 10000

## C3

With one token pair per fact (the model-defining control), the quotient removed 0 proof trees on 80 of 80 graphs, and every proof tree stayed its own monomial with coefficient 1.

- Label: actual local execution
- Evidence: results/experiment/analysis.json#/control_zero, results/experiment/analysis.json#/mechanism_ok, results/experiment/analysis.json#/mechanism_graphs
- Display values: 0, 80, 1

## C4

On the paper's 3-vertex shared-token variant, the 3 printed terms are the same with and without the quotient, while the full expansion loses 17 of 32 proof trees.

- Label: actual local execution
- Evidence: results/baseline/baseline.json, BASELINE_FIDELITY.md
- Display values: 3, 17, 32

## C5

Under source-shared tokens proofs also merge: the largest coefficient reached 36, 288, 1728, 14400 and 129600 for n = 4 to 8.

- Label: actual local execution
- Evidence: results/experiment/rows.json
- Display values: 36, 288, 1728, 14400, 129600, 4, 8

## C6

Our implementation matched 9 of 9 numbers printed in the paper, including the 6-monomial polynomial of Fig. 1 and the confidence score 0.54.

- Label: actual local execution
- Evidence: results/baseline/baseline.json, BASELINE_FIDELITY.md
- Display values: 9, 6, 1, 0.54

## C7

An independent validator recomputed all 203 rows and rejected 8 of 8 planted corruptions, and a clean rerun gave byte-identical results.

- Label: separately implemented local validation
- Evidence: results/extension-validation.json#/passed, results/rerun.json
- Display values: 203, 8

## C8

3 of 203 drawn graphs had a dominant vertex and were excluded by the sealed rule.

- Label: actual local execution
- Evidence: results/experiment/rows.json, results/extension-validation.json
- Display values: 3, 203

## C9

Limits: one sentence, G(n, 0.5) graphs, n up to 8, one sharing scheme; the control ran only for n = 4 and 5; no novelty search was run.

- Label: unrun
- Evidence: PROTOCOL.md
- Display values: 0.5, 8, 4, 5
