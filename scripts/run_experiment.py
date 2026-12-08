"""Sealed extension runner (PROTOCOL.md). Checks the seal, then writes results/experiment/ once.

Cohort: for each n in 4..8, seeds from 100000 + 1000 n upward until 40 graphs without a dominant
vertex are found. Graphs with a dominant vertex (product of k_x = 0) are logged as exclusions.
"""
import json
import math
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))

import provenance as pv  # noqa: E402
from prt.integrity import append_progress, check_seal, open_new  # noqa: E402

SIZES = (4, 5, 6, 7, 8)
PER_SIZE = 40
MECH_MAX_N = 5


def one_graph(n, seed):
    edges = pv.random_digraph(n, seed)
    U = list(range(n))
    k = pv.k_witnesses(n, edges)
    raw = math.prod(k)
    if raw == 0:
        return {"n": n, "seed": seed, "excluded": "dominant vertex"}
    src_q = pv.evaluate(pv.NO_DOMINANT_NNF, U, pv.graph_interp(edges, "source"))
    src_raw = pv.evaluate(pv.NO_DOMINANT_NNF, U, pv.graph_interp(edges, "source"), quotient=False)
    row = {"n": n, "seed": seed, "edges": len(edges), "proof_trees_raw": raw,
           "source_kept": src_q.coeff_sum(), "source_raw_sum": src_raw.coeff_sum(),
           "removed_share": 1 - src_q.coeff_sum() / raw,
           "source_monomials": src_q.n_monomials(), "source_max_coeff": max(src_q.terms.values(), default=0)}
    if n <= MECH_MAX_N:
        d_q = pv.evaluate(pv.NO_DOMINANT_NNF, U, pv.graph_interp(edges, "distinct"))
        d_raw = pv.evaluate(pv.NO_DOMINANT_NNF, U, pv.graph_interp(edges, "distinct"), quotient=False)
        row["control_removed_share"] = 1 - d_q.coeff_sum() / raw
        row["mechanism_holds"] = d_q == d_raw and d_q.n_monomials() == raw and set(d_q.terms.values()) == {1}
    return row


def main():
    problems = check_seal(PKG)
    if problems:
        sys.exit(f"seal check failed: {problems}")
    out_dir = os.path.join(PKG, "results", "experiment")
    if os.path.exists(out_dir):
        sys.exit("results/experiment exists; refusing to overwrite")
    os.makedirs(out_dir)
    progress = os.path.join(out_dir, "progress.jsonl")
    rows = []
    for n in SIZES:
        kept, seed = 0, 100000 + 1000 * n
        while kept < PER_SIZE:
            row = one_graph(n, seed)
            append_progress(progress, {**row, "t": time.time()})
            rows.append(row)
            kept += "excluded" not in row
            seed += 1
    with open_new(os.path.join(out_dir, "rows.json"), "x") as f:
        json.dump(rows, f, indent=1)
    print(f"{len(rows)} graphs written")


if __name__ == "__main__":
    main()
