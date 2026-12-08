# Findings

Paper: Gradel and Tannen, "Provenance Analysis and Semiring Semantics for First-Order Logic", arXiv 2412.07986v1, Sections 4.1 to 4.6.

## Primary result

On 40 random G(6, 0.5) digraphs without a dominant vertex, the quotient p p-bar = 0 removed a mean 0.826 of the model-checking proof trees of "no dominant vertex" when every fact about an edge out of a vertex shares one token pair (95% interval 0.809 to 0.843, half-width 0.017, below the 0.02 precision floor). The share rose with the number of vertices: means 0.646, 0.751, 0.826, 0.884 and 0.912 for n = 4 to 8, 40 graphs each (Spearman rho 0.812 over 200 graphs, one-sided permutation p 0.0001 from 10000 shuffles). By the verdict rule sealed in PROTOCOL.md before the cohort was drawn, the hypothesis is supported. Label: actual local execution, then separately implemented local validation and clean rerun.

## Control

The same graphs with one token pair per fact (the model-defining interpretation) lost 0 proof trees to the quotient on 80 of 80 graphs (n = 4 and 5). On the same 80 graphs the mechanism check held: the polynomial was the same with and without the quotient, had exactly prod_x k_x monomials, and every coefficient was 1, as Proposition 11 predicts.

## What this adds to the paper

The paper prints 3 terms of its 3-vertex shared-token variant (Section 4.2) and marks that interpretation as not model-defining. Our baseline reproduced those 3 terms (4p^2, 2 p~ q~, p~^3) both with and without the quotient, so the printed terms cannot show what the quotient does. On the full expansion it removes 17 of 32 proof trees. Across the cohort the same holds: under source-shared tokens most proof trees cancel, and proofs also merge, since the largest coefficient reached 36, 288, 1728, 14400 and 129600 for n = 4 to 8. Neither effect conflicts with the paper, whose Proposition 11 covers only model-defining interpretations.

## Baseline

9 of 9 checks against printed numbers were within tolerance (BASELINE_FIDELITY.md): the 6-monomial polynomial of Fig. 1, the 3 variant terms, the minimal explanations p r~ and p t, the Viterbi score 0.54, the access level P, 2^n normal-form monomials for n = 1 to 16, and the existential bound on 21 of 21 graphs. The authors release no code, so this is our own standard-library Python implementation.

## What failed or was excluded

Nothing failed. 3 of 203 drawn graphs had a dominant vertex (2 at n = 4, 1 at n = 6), so the sentence is false there and has no proof; they were excluded by the sealed rule, not replaced by any other rule. At n = 4, 32 of 40 graphs were above 0.5 removed; at n = 5, 39 of 40; at n = 6 to 8, 40 of 40.

## Checks

- An independent validator that imports nothing from our source recomputed all 203 rows and every analysis field (relative tolerance 1e-12) and rejected 8 of 8 planted corruptions. The kept count agreed between polynomial expansion and a separate subset count on 200 of 200 graphs.
- A clean rerun of the sealed files in a fresh directory gave byte-identical rows.json and analysis.json.

## Limits

- One sentence, one random graph model (G(n, 0.5)), n up to 8, and one way of sharing tokens (by source vertex). Other sentences, densities or sharing schemes may behave differently.
- The control and the mechanism check ran only for n = 4 and 5 (80 graphs); for n = 6 to 8 the per-fact result rests on Proposition 11, not on a run.
- The paper does not say what not Ebc maps to in its variant; we used q~ because the printed middle factor contains it. This affects the baseline variant only, not the cohort.
- The precision floor was met at n = 6, 7 and 8 (half-widths 0.017, 0.015, 0.011) but not at n = 4 and 5 (0.049, 0.029); those two means are less precise.

## Unrun

- Novelty search for earlier measurements of the quotient under shared tokens (quick depth). No command was fixed; it needs a manual search of arXiv and OpenAlex for semiring provenance with shared or source-level tokens.
- Other sentences and sharing schemes (IDEAS.md candidates 2 to 4): proposed, not run.
