"""Sealed analysis for PROTOCOL.md. Reads results/experiment/rows.json, writes results/experiment/analysis.json once."""
import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))

from prt.integrity import check_seal, open_new  # noqa: E402

Z95 = 1.959964


def ranks(xs):
    order = sorted(range(len(xs)), key=lambda i: xs[i])
    r = [0.0] * len(xs)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and xs[order[j + 1]] == xs[order[i]]:
            j += 1
        for k in range(i, j + 1):
            r[order[k]] = (i + j) / 2 + 1
        i = j + 1
    return r


def spearman(x, y):
    rx, ry = ranks(x), ranks(y)
    mx, my = sum(rx) / len(rx), sum(ry) / len(ry)
    num = sum((a - mx) * (b - my) for a, b in zip(rx, ry))
    den = (sum((a - mx) ** 2 for a in rx) * sum((b - my) ** 2 for b in ry)) ** 0.5
    return num / den


def main():
    problems = check_seal(PKG)
    if problems:
        sys.exit(f"seal check failed: {problems}")
    with open(os.path.join(PKG, "results", "experiment", "rows.json")) as f:
        rows = [r for r in json.load(f) if "excluded" not in r]
    per_n = {}
    for n in sorted({r["n"] for r in rows}):
        xs = [r["removed_share"] for r in rows if r["n"] == n]
        m = sum(xs) / len(xs)
        sd = (sum((x - m) ** 2 for x in xs) / (len(xs) - 1)) ** 0.5
        hw = Z95 * sd / len(xs) ** 0.5
        per_n[n] = {"graphs": len(xs), "mean": m, "sd": sd, "ci95": [m - hw, m + hw], "halfwidth": hw}
    ns = [r["n"] for r in rows]
    sh = [r["removed_share"] for r in rows]
    rho = spearman(ns, sh)
    rng = random.Random(0)
    perm = 0
    for _ in range(10000):
        s2 = sh[:]
        rng.shuffle(s2)
        perm += spearman(ns, s2) >= rho
    p_one_sided = (perm + 1) / 10001
    mech = [r for r in rows if "mechanism_holds" in r]
    control_zero = all(r["control_removed_share"] == 0 for r in mech)
    mech_ok = all(r["mechanism_holds"] for r in mech)
    lo, hi = per_n[6]["ci95"]
    if not (control_zero and mech_ok):
        verdict = "implementation failure"
    elif per_n[6]["halfwidth"] > 0.02:
        verdict = "inconclusive: precision floor missed"
    elif lo > 0.5 and rho > 0 and p_one_sided < 0.05:
        verdict = "supported"
    elif hi <= 0.5:
        verdict = "refuted"
    else:
        verdict = "inconclusive"
    out = {"per_n": per_n, "spearman_rho": rho, "perm_p_one_sided": p_one_sided,
           "mechanism_graphs": len(mech), "mechanism_ok": mech_ok, "control_zero": control_zero, "verdict": verdict}
    with open_new(os.path.join(PKG, "results", "experiment", "analysis.json"), "x") as f:
        json.dump(out, f, indent=1)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
