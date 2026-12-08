# Ideas

## Candidates

1. Quotient loss under source-shared tokens: on random digraphs, measure the share of proof trees of "no dominant vertex" that p p-bar = 0 removes when all facts about edges out of a vertex share one token pair, against per-fact tokens. Chosen.
2. Size curve for Proposition 13: monomial counts of several existential sentences against |A| on random structures, fitting the polynomial degree.
3. Factored size against normal-form size for forall-exists sentences (Section 4.3) over random digraphs, under a fixed node-count measure.
4. Confidence stability: how the Viterbi score of Section 4.5 changes when token-level tracking is coarsened to source-level tracking on the same graphs.

## Novelty check

Not searched (quick depth). The closest paper met in the reading is the chosen paper itself (arXiv 2412.07986v1), whose Section 4.2 variant paragraph uses shared tokens on one 3-vertex example and prints 3 terms. Candidate 1 may already be covered by later semiring-provenance work; that is unchecked.

## Chosen hypothesis

Mechanism: with per-fact tokens the interpretation is model-defining, so a token and its complement never both appear and the quotient removes nothing; every one of the prod_x k_x proof trees is its own monomial with coefficient 1 (k_x = number of y != x with not Exy or Eyx). With source-shared tokens, the witness chosen for x can use s_y (edge y to x present) while the witness for y uses s_y-bar (an absent edge out of y), and the quotient deletes that proof. More vertices give more such pairs per proof.

Hypothesis H: on G(n, 0.5) digraphs without a dominant vertex, the quotient removes more than half of all proof trees at n = 6 under source-shared tokens (mean share above 0.5), the mean share rises from n = 4 to n = 8, and the per-fact control removes exactly 0.

Outcomes that can be told apart:
- H supported: mean share at n = 6 above 0.5 with the 95% interval wholly above 0.5, positive rank correlation of share with n, control share 0 on every graph.
- H refuted on size: 95% interval at n = 6 wholly at or below 0.5.
- Inconclusive: interval straddles 0.5.
- Implementation failure: any control share above 0, or any mechanism check failure.
