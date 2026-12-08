"""Discriminating-power check on the development slice (seeds 0 to 9, disjoint from the sealed cohort).

For each random digraph, computes the share of proof trees of the no-dominant-vertex sentence that the
quotient p p~ = 0 removes under source-shared tokens, and checks the distinct-token mechanism.
Writes results/dev/dev_power.json once.
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))

import provenance as pv  # noqa: E402
from prt.integrity import open_new  # noqa: E402


def removed_share(n, edges):
    U = list(range(n))
    raw = math.prod(pv.k_witnesses(n, edges))
    if raw == 0:
        return None
    kept = pv.evaluate(pv.NO_DOMINANT_NNF, U, pv.graph_interp(edges, "source")).coeff_sum()
    return 1 - kept / raw


def main():
    rows = []
    for n in (4, 5, 6):
        for seed in range(10):
            edges = pv.random_digraph(n, seed)
            share = removed_share(n, edges)
            mech = None
            if n <= 5:
                d = pv.evaluate(pv.NO_DOMINANT_NNF, list(range(n)), pv.graph_interp(edges, "distinct"))
                k = math.prod(pv.k_witnesses(n, edges))
                mech = d.n_monomials() == k and set(d.terms.values()) <= {1}
            rows.append({"n": n, "seed": seed, "removed_share": share, "distinct_mechanism_holds": mech})
    summary = {}
    for n in (4, 5, 6):
        xs = [r["removed_share"] for r in rows if r["n"] == n and r["removed_share"] is not None]
        m = sum(xs) / len(xs)
        sd = (sum((x - m) ** 2 for x in xs) / (len(xs) - 1)) ** 0.5
        summary[n] = {"graphs": len(xs), "mean": m, "sd": sd, "min": min(xs), "max": max(xs),
                      "graphs_needed_halfwidth_0.02": math.ceil((1.96 * sd / 0.02) ** 2)}
    out = {"rows": rows, "summary": summary}
    with open_new(os.path.join(PKG, "results", "dev", "dev_power.json"), "x") as f:
        json.dump(out, f, indent=1)
    print(json.dumps(summary, indent=1))
    print("mechanism", [r["distinct_mechanism_holds"] for r in rows if r["n"] <= 5])


if __name__ == "__main__":
    main()
