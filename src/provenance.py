"""Dual-indeterminate polynomials N[X, X-bar] and NNF first-order evaluation over a finite universe.

Follows Sections 3.1 and 4.1 of Gradel and Tannen, arXiv 2412.07986v1. A token is a string; its
complement is the same string with a trailing "~". A monomial is a sorted tuple of (token, exponent).
"""
from itertools import product as _cartesian


def bar(token):
    return token[:-1] if token.endswith("~") else token + "~"


def _mono_mul(m1, m2):
    exps = dict(m1)
    for tok, e in m2:
        exps[tok] = exps.get(tok, 0) + e
    return tuple(sorted(exps.items()))


def _killed(mono):
    toks = {t for t, _ in mono}
    return any(bar(t) in toks for t in toks)


class Poly:
    """Polynomial with natural coefficients. quotient=True applies p * p~ = 0 after every product."""

    def __init__(self, terms=None, quotient=True):
        self.terms = {m: c for m, c in (terms or {}).items() if c}
        self.quotient = quotient

    @classmethod
    def const(cls, n, quotient=True):
        return cls({(): n} if n else {}, quotient)

    @classmethod
    def token(cls, tok, quotient=True):
        return cls({((tok, 1),): 1}, quotient)

    def __add__(self, other):
        out = dict(self.terms)
        for m, c in other.terms.items():
            out[m] = out.get(m, 0) + c
        return Poly(out, self.quotient)

    def __mul__(self, other):
        out = {}
        for m1, c1 in self.terms.items():
            for m2, c2 in other.terms.items():
                m = _mono_mul(m1, m2)
                if self.quotient and _killed(m):
                    continue
                out[m] = out.get(m, 0) + c1 * c2
        return Poly(out, self.quotient)

    def __eq__(self, other):
        return self.terms == other.terms

    def n_monomials(self):
        return len(self.terms)

    def coeff_sum(self):
        return sum(self.terms.values())

    def coeff(self, mono_dict):
        return self.terms.get(tuple(sorted(mono_dict.items())), 0)

    def evaluate(self, valuation, plus, times, zero, one):
        """Apply the homomorphism fixed by a token valuation (Proposition 10) into another semiring."""
        total = zero
        for mono, c in self.terms.items():
            v = one
            for tok, e in mono:
                for _ in range(e):
                    v = times(v, valuation[tok])
            for _ in range(c):
                total = plus(total, v)
        return total


def evaluate(formula, universe, interp, env=None, quotient=True):
    """Evaluate an NNF formula given as nested tuples: ("lit", rel, vars, positive), ("eq", x, y, equal),
    ("and" | "or", f, g), ("forall" | "exists", x, f). interp(rel, args, positive) returns a Poly,
    an int 0/1, or a token string."""
    env = env or {}
    kind = formula[0]
    if kind == "lit":
        _, rel, vs, pos = formula
        val = interp(rel, tuple(env[v] for v in vs), pos)
        if isinstance(val, str):
            return Poly.token(val, quotient)
        if isinstance(val, int):
            return Poly.const(val, quotient)
        return val
    if kind == "eq":
        _, x, y, equal = formula
        return Poly.const(int((env[x] == env[y]) == equal), quotient)
    if kind in ("and", "or"):
        a = evaluate(formula[1], universe, interp, env, quotient)
        b = evaluate(formula[2], universe, interp, env, quotient)
        return a * b if kind == "and" else a + b
    if kind in ("forall", "exists"):
        _, x, body = formula
        acc = Poly.const(1 if kind == "forall" else 0, quotient)
        for a in universe:
            v = evaluate(body, universe, interp, {**env, x: a}, quotient)
            acc = acc * v if kind == "forall" else acc + v
        return acc
    raise ValueError(kind)


def expression_size(formula, universe, interp, env=None):
    """Node count of the parenthesized provenance expression (leaves and binary operators).

    The paper leaves the size measure open (Proposition 12); this counts one per token or constant
    leaf and one per + or * node of the unexpanded expression tree.
    """
    env = env or {}
    kind = formula[0]
    if kind in ("lit", "eq"):
        return 1
    if kind in ("and", "or"):
        return 1 + expression_size(formula[1], universe, interp, env) + expression_size(formula[2], universe, interp, env)
    _, x, body = formula
    sizes = [expression_size(body, universe, interp, {**env, x: a}) for a in universe]
    return sum(sizes) + len(sizes) - 1


# Sentences used in the reproduction.

NO_DOMINANT_NNF = ("forall", "x", ("exists", "y", ("and", ("eq", "x", "y", False),
                   ("or", ("lit", "E", ("x", "y"), False), ("lit", "E", ("y", "x"), True)))))

TAUTOLOGY = ("forall", "x", ("or", ("lit", "R", ("x",), True), ("lit", "R", ("x",), False)))

EXISTS_ASYM = ("exists", "x", ("exists", "y", ("and", ("lit", "E", ("x", "y"), True), ("lit", "E", ("y", "x"), False))))


def fig1_interp(rel, args, pos):
    """The model-defining provenance-tracking interpretation beta of Fig. 1 (Section 4.2)."""
    tracked = {("a", "b"): ("p", True), ("b", "c"): ("q", True), ("b", "a"): ("t", True),
               ("a", "c"): ("r", False), ("c", "b"): ("s", False)}
    if args in tracked:
        tok, present = tracked[args]
        if present:
            return tok if pos else 0
        return 0 if pos else bar(tok)
    return 0 if pos else 1


def fig1_variant_interp(rel, args, pos):
    """Section 4.2 variant: Eac set to 1, and Eab, Ecb, Eba all tracked by p / p~.

    The paper does not print the value of the negative fact not Ebc in the variant; the printed
    factor (2p + q~ + p~) requires it to be q~, so that is used here.
    """
    if args == ("a", "c"):
        return 1 if pos else 0
    if args in (("a", "b"), ("c", "b"), ("b", "a")):
        return "p" if pos else "p~"
    if args == ("b", "c"):
        return "q" if pos else "q~"
    return 0 if pos else 1


def graph_interp(edges, tokens="distinct"):
    """Interpretation for a digraph that tracks every edge fact.

    distinct: model-defining, one token per ordered pair (present edge -> e_uv, absent -> e_uv~).
    source: one token per source vertex u shared by all facts about edges out of u (present -> s_u,
    absent -> s_u~); the coarse "same data source" tracking the paper describes for its variant.
    """
    def interp(rel, args, pos):
        u, v = args
        if u == v:
            return 0 if pos else 1
        tok = f"e_{u}{v}" if tokens == "distinct" else f"s_{u}"
        present = (u, v) in edges
        if present:
            return tok if pos else 0
        return 0 if pos else bar(tok)
    return interp


def k_witnesses(n, edges):
    """For the no-dominant-vertex sentence: k_x = number of y != x with (not Exy) or Eyx true."""
    out = []
    for x in range(n):
        out.append(sum(((x, y) not in edges) + ((y, x) in edges) for y in range(n) if y != x))
    return out


def random_digraph(n, seed, p=0.5):
    import random
    rng = random.Random(seed)
    return {(u, v) for u, v in _cartesian(range(n), range(n)) if u != v and rng.random() < p}
