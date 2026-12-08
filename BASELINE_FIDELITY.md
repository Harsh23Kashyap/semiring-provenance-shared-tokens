# Baseline fidelity

Written 2026-12-06 before `scripts/baseline.py` was run. The authors release no code, outputs or logs, so the baseline is a fresh standard-library Python implementation (`src/provenance.py`) checked against the numbers printed in the paper.

## Reported

All from Gradel and Tannen, arXiv 2412.07986v1.

1. Section 4.2, Fig. 1 model G under beta: the provenance of phi = "no dominant vertex" is (r~ + t) p (1 + q + s~) = p r~ + p t + p q r~ + p q t + p r~ s~ + p s~ t. 6 monomials, every coefficient 1, every exponent 1.
2. Section 4.2 variant (r replaced by 1, Eab, Ecb, Eba sharing p / p~): (p~ + p)(2p + q~ + p~)(2 + q + p~), with printed terms 4p^2, 2 p~ q~ and p~^3. The full expansion is not printed.
3. Section 4.4: the minimal explanations are p r~ and p t.
4. Section 4.5: Viterbi score with f(p) = f(q) = 0.9, f(t) = 0.2, f(r~) = f(s~) = 0.6, other tracked tokens 0 and other negated tokens 1, is 0.54.
5. Section 4.6: access-control value with p, q, t mapped to P and r~, s~ to T is P (public), and the monomial p r~ alone has clearance T.
6. Section 4.3: forall x (Rx or not Rx) over n elements with R a_i = p_i, not R a_i = p_i~ has a factored expression of size O(n) and a normal form of size Omega(2^n). Proposition 13: an existential NNF sentence has polynomially many monomials.

## Ours

- Implementation: our own code from Definitions in Sections 3.1 and 4.1; no upstream code exists.
- Negation is applied by writing the sentences directly in NNF, as the paper does.
- Variant (item 2): the paper does not say what not Ebc maps to. We use q~ because the printed middle factor contains q~. This is our inference, recorded in `src/provenance.py`.
- We compute the variant both with the quotient p p~ = 0 and without it, to settle whether the printed terms are stated before or after the quotient.
- Item 6: the paper leaves the size measure open. We count monomials of the normal form and nodes of the unexpanded expression tree, for n = 1 to 16.
- Proposition 13 is checked on one existential sentence, exists x exists y (Exy and not Eyx), over random digraphs with distinct tokens, n = 2 to 8.

## Tolerance

Stated before running.

- Items 1, 3, 5: exact match (same monomial set, same coefficients). Any difference is a failure.
- Item 2: exact match of the three printed coefficients (4, 2, 1). The remaining terms are not checked because the paper does not print them.
- Item 4: absolute difference at most 1e-9 from 0.54 (floating-point product of three decimals).
- Item 6: monomial count exactly 2^n for every n from 1 to 16; expression node count grows linearly (exact count 4n - 1 under our measure, predicted from the tree shape). Existential sentence: monomial count at most n(n - 1) for every graph.

## Verdict

Run 2026-12-06 (actual local execution, `scripts/baseline.py`, 1.1 s, receipt `results/baseline/receipt.json.gz`, output `results/baseline/baseline.json`). Within tolerance on all 9 of 9 checks.

- Item 1: 6 of 6 monomials match, all coefficients 1.
- Item 2: coefficients 4, 2 and 1 for 4p^2, 2 p~ q~ and p~^3, both with and without the quotient. So the three printed terms cannot settle whether the paper expanded before or after the quotient. The quotient does change the rest: 15 monomials with coefficient sum 32 without it, 8 monomials with sum 15 with it, so 17 of 32 proof trees are removed.
- Item 3: minimal explanations p r~ and p t.
- Item 4: 0.54 (difference under 1e-9).
- Item 5: phi gets P, the monomial p r~ gets T.
- Item 6: 2^n monomials for every n from 1 to 16 (16 of 16) against 4n - 1 expression nodes; the existential sentence stayed within n(n - 1) monomials on 21 of 21 graphs (n = 2 to 8, 3 graphs each).
