# Gap

Source: Gradel and Tannen, "Provenance Analysis and Semiring Semantics for First-Order Logic", arXiv 2412.07986v1, Sections 3.1 and 4.1 to 4.6.

## Demonstrated

- First-order sentences in negation normal form get a value in any commutative semiring once literals are annotated; tracking negated facts uses dual-indeterminate polynomials N[X, X-bar] with p p-bar = 0 (Section 4.1).
- One worked model (Fig. 1, a 3-vertex digraph) gives a 6-monomial provenance for "no dominant vertex", and the same polynomial yields explanations, a Viterbi confidence of 0.54 and an access-control level P through homomorphisms (Sections 4.2, 4.4 to 4.6).
- Proposition 11: for model-defining provenance-tracking interpretations, monomials with coefficients count model-checking proof trees.
- Section 4.3: a factored expression of size O(n) against a normal form of 2^n monomials for a tautology; existential NNF sentences give polynomially many monomials. These are stated with one example each and no measurement.
- Section 4.2 sketches a variant where three edges share one token pair ("same data source"). The authors mark it as not model-defining and print only 3 of its terms.

## Reproducible here

All of it, on a laptop CPU in about one second: the 6 monomials, the 3 printed variant terms, 0.54, P, the two minimal explanations, 2^n for n = 1 to 16, and the existential bound on 21 random digraphs (BASELINE_FIDELITY.md, 9 of 9 checks within tolerance).

## Weakness

- The shared-token variant is the realistic case when provenance is recorded per data source rather than per fact, but the paper gives one 3-vertex instance and does not say how much the quotient p p-bar = 0 changes the result. In our baseline it removes 17 of 32 proof trees on that one instance; the paper's printed terms cannot show this because those 3 terms are unchanged by the quotient.
- Proposition 11 (one monomial per proof tree) is proved only for model-defining interpretations. Under source-shared tokens, how many proof trees are lost to the quotient, and how this grows with model size, is not measured.
- The size measure for Proposition 12 is not fixed (open question in READ_COVERAGE.json).

## Prior work

Quick depth: no literature search was run. The closest work met in the reading is the paper's own variant paragraph in Section 4.2, and its Section 4.3 size discussion. Whether later work measures the quotient's effect under shared tokens is not known.

## Outcomes

- Useful: on random digraphs, the share of proof trees removed by the quotient under source-shared tokens is measured with a 95% interval half-width of at most 0.02 at n = 6, with its trend over n = 4 to 8, while the per-fact (model-defining) control shows exactly 0 removed.
- Tie: the share is near 0 under source-shared tokens too, so the quotient is irrelevant in practice for this sentence.
- Failure: the control removes a nonzero share or the brute-force count disagrees with the polynomial count, which would mean our implementation is wrong.
