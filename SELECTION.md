# Paper selection

Checked 2026-12-06. Speed-first rule: at most 2 candidates, take the first that passes the feasibility gate. Candidate 1 passed, so candidate 2 was listed but not gated.

## Candidate 1: Provenance Analysis and Semiring Semantics for First-Order Logic

- Venue and year: arXiv preprint, 2024 (arXiv:2412.07986v1, 10 Dec 2024, cs.LO). The arXiv comment notes substantial text overlap with arXiv:1712.01980, the 2017 version by the same authors.
- Authors: Erich Grädel (RWTH Aachen University, Germany), Val Tannen (Univ. of Pennsylvania, U.S.A.). Tannen is author 2 of 2. Affiliations verified on page 1 of the PDF and in the LaTeX source.
- Open-access URL: https://arxiv.org/abs/2412.07986v1 (PDF https://arxiv.org/pdf/2412.07986v1)
- Paper license: CC BY-NC-ND 4.0 (from the arXiv abstract page). Short quotes and citation only; no figures or text copied into public files.
- Code: none released. The LaTeX source has no repository link. The reproduction would be a fresh Python implementation of the definitions (standard library plus pytest from pip), so there is no third-party code license to read.
- Data: none needed. The paper's examples are small synthetic structures defined in the text (a 3-vertex digraph in Figure 1, and a unary relation over n elements for the size argument).

### Feasibility gate

- Authorship: pass (Tannen co-author, Penn affiliation printed in the paper).
- Access: pass (open arXiv PDF and source).
- Artifact: pass with a note. No upstream code; the semantics are fully specified in Definition (semiring interpretations, Section 3.1) and the dual-indeterminate quotient (Section 4.1), so a reimplementation is direct.
- Data: pass (synthetic structures from the paper).
- Compute fit: pass. Evaluating first-order sentences over universes of a few to about 20 elements in the semiring of dual-indeterminate polynomials is pure Python on a CPU. Estimated under 1 minute per run, so under 2 minutes with the clean rerun, well inside the 30-minute cap. No timing study: every measured quantity is deterministic.
- Scale: pass. The paper's claims are exact at the scale it states them: the Figure 1 polynomial has 6 monomials; the tautology over n elements has 2^n monomials in normal form against an O(n) factored expression; existential NNF sentences give polynomially many monomials. All can be checked at n from 1 to about 20.

### Substance scores

- Scientific value (30): 18. Negation-aware semiring provenance is the base of later semiring-semantics work the paper surveys; a reproduction checks worked examples and size claims, not a new empirical result.
- Centrality (25): 23. Tannen is one of two authors, and semiring provenance is the line his department profile calls "a foundational contribution".
- Headroom (20): 10. The paper states the size results as propositions with one example; measuring monomial counts against factored-expression size over more sentence shapes is open room.
- Scale invariance (15): 13. Counts are exact and do not depend on hardware.
- Application and fit (10): 6. Fits the hint (provenance semiring evaluation on synthetic relations, deterministic polynomial size).
- Total: 70 of 100.

## Candidate 2: Evaluating Datalog over Semirings: A Grounding-based Approach

- Venue and year: PODS 2024, Proc. ACM Manag. Data (DOI 10.1145/3651591); arXiv:2403.12436v1.
- Authors: Hangdong Zhao, Shaleen Deep, Paraschos Koutris, Sudeepa Roy, Val Tannen (author 5 of 5), per the arXiv API. Affiliations not checked.
- Paper license: CC BY 4.0 (from the arXiv abstract page).
- Code, data, gate and scores: not checked, because candidate 1 passed first.

## Chosen paper

Chosen paper: candidate 1, "Provenance Analysis and Semiring Semantics for First-Order Logic" (Grädel and Tannen, arXiv:2412.07986v1). It passed the gate first, Tannen is one of two authors, and its results reduce to deterministic counts (monomials, coefficients, and the 0.54 confidence value of Section 4.5) that a small Python implementation can recompute on a laptop CPU in seconds.
