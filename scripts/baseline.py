"""Baseline: recompute the numbers printed in Sections 4.2 to 4.6 and check them against the paper.

Writes results/baseline/baseline.json once; refuses to overwrite.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))

import provenance as pv  # noqa: E402
from prt.integrity import open_new  # noqa: E402

G = ["a", "b", "c"]


def mono(**exps):
    return tuple(sorted((k.replace("_bar", "~"), v) for k, v in exps.items()))


def fig1():
    poly = pv.evaluate(pv.NO_DOMINANT_NNF, G, pv.fig1_interp)
    expected = {mono(p=1, r_bar=1): 1, mono(p=1, t=1): 1, mono(p=1, q=1, r_bar=1): 1,
                mono(p=1, q=1, t=1): 1, mono(p=1, r_bar=1, s_bar=1): 1, mono(p=1, s_bar=1, t=1): 1}
    return poly, {"monomials": poly.n_monomials(), "match": poly.terms == expected}


def variant():
    out = {}
    for q in (True, False):
        poly = pv.evaluate(pv.NO_DOMINANT_NNF, G, pv.fig1_variant_interp, quotient=q)
        out["with_quotient" if q else "without_quotient"] = {
            "4p^2": poly.coeff({"p": 2}), "2p~q~": poly.coeff({"p~": 1, "q~": 1}),
            "p~^3": poly.coeff({"p~": 3}), "monomials": poly.n_monomials(), "coeff_sum": poly.coeff_sum(),
        }
    return out


def explanations(poly):
    monos = [frozenset(t for t, _ in m) for m in poly.terms]
    minimal = [m for m in monos if not any(o < m for o in monos)]
    return sorted("".join(sorted(m)) for m in minimal)


def viterbi(poly):
    val = {"p": 0.9, "q": 0.9, "t": 0.2, "r~": 0.6, "s~": 0.6}
    return poly.evaluate(val, max, lambda a, b: a * b, 0.0, 1.0)


def access(poly):
    levels = {"0": 0, "T": 1, "S": 2, "C": 3, "P": 4}
    name = {v: k for k, v in levels.items()}
    val = {"p": 4, "q": 4, "t": 4, "r~": 1, "s~": 1}
    total = poly.evaluate(val, max, min, 0, 4)
    pr = pv.Poly({mono(p=1, r_bar=1): 1}).evaluate(val, max, min, 0, 4)
    return {"phi": name[total], "p r~": name[pr]}


def tautology(nmax=16):
    rows = []
    for n in range(1, nmax + 1):
        U = list(range(n))
        interp = lambda rel, args, pos: f"p{args[0]}" if pos else f"p{args[0]}~"
        poly = pv.evaluate(pv.TAUTOLOGY, U, interp)
        rows.append({"n": n, "monomials": poly.n_monomials(), "expr_nodes": pv.expression_size(pv.TAUTOLOGY, U, interp)})
    return rows


def existential(nmax=8, seeds=range(3)):
    rows = []
    for n in range(2, nmax + 1):
        for s in seeds:
            edges = pv.random_digraph(n, 1000 + 100 * n + s)
            poly = pv.evaluate(pv.EXISTS_ASYM, list(range(n)), pv.graph_interp(edges))
            rows.append({"n": n, "seed": 1000 + 100 * n + s, "monomials": poly.n_monomials(), "bound": n * (n - 1)})
    return rows


def main():
    poly, f1 = fig1()
    taut = tautology()
    ex = existential()
    v = variant()
    res = {
        "fig1": f1,
        "variant": v,
        "explanations": explanations(poly),
        "viterbi": viterbi(poly),
        "access": access(poly),
        "tautology": taut,
        "existential": ex,
    }
    checks = {
        "fig1_exact": f1["match"] and f1["monomials"] == 6,
        "variant_terms_with_quotient": [v["with_quotient"][k] for k in ("4p^2", "2p~q~", "p~^3")] == [4, 2, 1],
        "variant_terms_without_quotient": [v["without_quotient"][k] for k in ("4p^2", "2p~q~", "p~^3")] == [4, 2, 1],
        "explanations": res["explanations"] == sorted(["pr~", "pt"]),
        "viterbi": abs(res["viterbi"] - 0.54) <= 1e-9,
        "access": res["access"] == {"phi": "P", "p r~": "T"},
        "tautology_2^n": all(r["monomials"] == 2 ** r["n"] for r in taut),
        "tautology_linear": all(r["expr_nodes"] == 4 * r["n"] - 1 for r in taut),
        "existential_bound": all(r["monomials"] <= r["bound"] for r in ex),
    }
    res["checks"] = checks
    with open_new(os.path.join(PKG, "results", "baseline", "baseline.json"), "x") as f:
        json.dump(res, f, indent=1)
    print(json.dumps(checks, indent=1))
    print("viterbi", res["viterbi"], "access", res["access"], "explanations", res["explanations"])
    print("variant", json.dumps(v))


if __name__ == "__main__":
    main()
