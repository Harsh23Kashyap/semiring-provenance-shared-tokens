"""Independent validator for the sealed extension run (PROTOCOL.md).

Written from PROTOCOL.md, the raw outputs and the paper's semantics only; it imports nothing from
src/ or scripts/. It regenerates each graph from its seed (Python random.Random(seed), one draw per
ordered pair u != v in row-major order, edge if the draw is below 0.5), recomputes every per-row
count with its own polynomial arithmetic, recomputes the analysis, checks hashes and identities,
and confirms that planted corruptions are rejected.

Usage: python3 validate/validate_extension.py [--out results/extension-validation.json]
"""
import copy
import hashlib
import json
import math
import os
import random
import sys

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXP = os.path.join(PKG, "results", "experiment")
SIZES = (4, 5, 6, 7, 8)
PER_SIZE = 40
MECH_MAX_N = 5
Z95 = 1.959964
EPS = 1e-12


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def digraph(n, seed):
    rng = random.Random(seed)
    edges = set()
    for u in range(n):
        for v in range(n):
            if u != v and rng.random() < 0.5:
                edges.add((u, v))
    return edges


def factors(n, edges, tokens):
    """One factor per x: the sum over witnesses y != x of the provenance of (not Exy) or Eyx.

    Variables are (name, polarity). Source tokens: every fact about an edge out of u carries s_u;
    per-fact tokens: the fact about (u, v) carries e_uv. Polarity 1 = positive literal, 0 = negated.
    """
    out = []
    for x in range(n):
        f = []
        for y in range(n):
            if y == x:
                continue
            if (x, y) not in edges:
                f.append(((x,) if tokens == "source" else (x, y), 0))
            if (y, x) in edges:
                f.append(((y,) if tokens == "source" else (y, x), 1))
        out.append(f)
    return out


def expand(fs):
    """Multiply the factors; a monomial is a sorted tuple of (variable, polarity, exponent)."""
    poly = {(): 1}
    for f in fs:
        nxt = {}
        for mono, c in poly.items():
            d = {(v, p): e for v, p, e in mono}
            for lit in f:
                d2 = dict(d)
                d2[lit] = d2.get(lit, 0) + 1
                key = tuple(sorted((v, p, e) for (v, p), e in d2.items()))
                nxt[key] = nxt.get(key, 0) + c
        poly = nxt
    return poly


def quotient(poly):
    """Drop every monomial that contains a variable and its negation (p times p-bar = 0)."""
    out = {}
    for mono, c in poly.items():
        pol = {}
        clash = False
        for v, p, _ in mono:
            if pol.setdefault(v, p) != p:
                clash = True
                break
        if not clash:
            out[mono] = c
    return out


def kept_by_subsets(n, edges):
    """Second, separate count of source-token proof trees kept: sum over the set N of vertices that
    use their negated branch; every other vertex must use a positive witness outside N."""
    total = 0
    for mask in range(1 << n):
        prod = 1
        for x in range(n):
            if mask >> x & 1:
                prod *= sum(1 for y in range(n) if y != x and (x, y) not in edges)
            else:
                prod *= sum(1 for y in range(n) if y != x and not mask >> y & 1 and (y, x) in edges)
            if prod == 0:
                break
        total += prod
    return total


def recompute_row(n, seed):
    edges = digraph(n, seed)
    k = [sum(((x, y) not in edges) + ((y, x) in edges) for y in range(n) if y != x) for x in range(n)]
    raw = math.prod(k)
    if raw == 0:
        return {"n": n, "seed": seed, "excluded": "dominant vertex"}, None
    src = expand(factors(n, edges, "source"))
    src_q = quotient(src)
    kept = sum(src_q.values())
    row = {"n": n, "seed": seed, "edges": len(edges), "proof_trees_raw": raw,
           "source_kept": kept, "source_raw_sum": sum(src.values()),
           "removed_share": 1 - kept / raw, "source_monomials": len(src_q),
           "source_max_coeff": max(src_q.values(), default=0)}
    extra = {"kept_by_subsets": kept_by_subsets(n, edges)}
    if n <= MECH_MAX_N:
        d = expand(factors(n, edges, "distinct"))
        d_q = quotient(d)
        row["control_removed_share"] = 1 - sum(d_q.values()) / raw
        row["mechanism_holds"] = d_q == d and len(d_q) == raw and set(d_q.values()) == {1}
    return row, extra


def ranks(xs):
    order = sorted(range(len(xs)), key=lambda i: xs[i])
    r = [0.0] * len(xs)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and xs[order[j + 1]] == xs[order[i]]:
            j += 1
        for t in range(i, j + 1):
            r[order[t]] = (i + j) / 2 + 1
        i = j + 1
    return r


def pearson(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    return num / (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** 0.5


def analysis(rows):
    kept = [r for r in rows if "excluded" not in r]
    per_n = {}
    for n in SIZES:
        xs = [r["removed_share"] for r in kept if r["n"] == n]
        m = sum(xs) / len(xs)
        sd = math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))
        hw = Z95 * sd / math.sqrt(len(xs))
        per_n[str(n)] = {"graphs": len(xs), "mean": m, "sd": sd, "ci95": [m - hw, m + hw], "halfwidth": hw}
    ns = [r["n"] for r in kept]
    sh = [r["removed_share"] for r in kept]
    rho = pearson(ranks(ns), ranks(sh))
    rng = random.Random(0)
    hits = 0
    for _ in range(10000):
        s2 = sh[:]
        rng.shuffle(s2)
        hits += pearson(ranks(ns), ranks(s2)) >= rho
    p = (hits + 1) / 10001
    mech = [r for r in kept if "mechanism_holds" in r]
    control_zero = all(r["control_removed_share"] == 0 for r in mech)
    mech_ok = all(r["mechanism_holds"] for r in mech)
    lo, hi = per_n["6"]["ci95"]
    if not (control_zero and mech_ok):
        verdict = "implementation failure"
    elif per_n["6"]["halfwidth"] > 0.02:
        verdict = "inconclusive: precision floor missed"
    elif lo > 0.5 and rho > 0 and p < 0.05:
        verdict = "supported"
    elif hi <= 0.5:
        verdict = "refuted"
    else:
        verdict = "inconclusive"
    return {"per_n": per_n, "spearman_rho": rho, "perm_p_one_sided": p, "mechanism_graphs": len(mech),
            "mechanism_ok": mech_ok, "control_zero": control_zero, "verdict": verdict}


def close(a, b):
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(close(a[k], b[k]) for k in a)
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(close(x, y) for x, y in zip(a, b))
    if isinstance(a, bool) or isinstance(b, bool) or isinstance(a, str) or isinstance(b, str):
        return a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) <= EPS * max(1.0, abs(a), abs(b))
    return a == b


def check_rows(rows, truth):
    """Return a list of problems for a rows.json candidate against the protocol and recomputation."""
    problems = []
    expected_order = [(t["n"], t["seed"]) for t in truth]
    got_order = [(r.get("n"), r.get("seed")) for r in rows]
    if got_order != expected_order:
        problems.append(f"cohort membership or order differs from the protocol rule ({len(rows)} rows vs {len(truth)})")
    for n in SIZES:
        kept = [r for r in rows if r.get("n") == n and "excluded" not in r]
        if len(kept) != PER_SIZE:
            problems.append(f"n = {n}: {len(kept)} graphs kept, protocol needs {PER_SIZE}")
    by_key = {(t["n"], t["seed"]): t for t in truth}
    for r in rows:
        t = by_key.get((r.get("n"), r.get("seed")))
        if t is None:
            continue
        if not close(r, t):
            diff = [k for k in set(r) | set(t) if not close(r.get(k), t.get(k))]
            problems.append(f"row n={r['n']} seed={r['seed']}: fields differ from recomputation {sorted(diff)}")
        if "excluded" not in r:
            if r.get("source_raw_sum") != r.get("proof_trees_raw"):
                problems.append(f"row seed={r['seed']}: raw coefficient sum != prod k_x")
            if not r.get("source_kept", 0) <= r.get("proof_trees_raw", 0):
                problems.append(f"row seed={r['seed']}: kept exceeds raw")
            if abs(r.get("removed_share", -1) - (1 - r.get("source_kept", 0) / r.get("proof_trees_raw", 1))) > EPS:
                problems.append(f"row seed={r['seed']}: removed_share != 1 - kept / raw")
    return problems


def main():
    out_rel = "results/extension-validation.json"
    if "--out" in sys.argv:
        out_rel = sys.argv[sys.argv.index("--out") + 1]
    out_path = os.path.join(PKG, out_rel)
    if os.path.exists(out_path):
        sys.exit(f"{out_rel} exists; a validation record is never overwritten")
    rows_p, ana_p, prog_p = (os.path.join(EXP, f) for f in ("rows.json", "analysis.json", "progress.jsonl"))
    inputs = {os.path.relpath(p, PKG): sha256(p) for p in (rows_p, ana_p, prog_p)}
    with open(rows_p) as f:
        rows = json.load(f)
    with open(ana_p) as f:
        ana = json.load(f)
    with open(prog_p) as f:
        prog = [json.loads(line) for line in f if line.strip()]

    checks = []

    def add(name, ok, detail=""):
        checks.append({"name": name, "ok": bool(ok), "detail": detail})

    # Hashes: sealed files unchanged since the seal, receipts present.
    with open(os.path.join(PKG, "results", "freeze.json")) as f:
        seal = json.load(f)
    changed = [rel for rel, d in seal["files"].items() if sha256(os.path.join(PKG, rel)) != d]
    add("sealed files match results/freeze.json", not changed, f"{len(seal['files']) - len(changed)} of {len(seal['files'])} match")

    # Recompute the cohort from the protocol's seed rule.
    truth, extras = [], {}
    for n in SIZES:
        kept, seed = 0, 100000 + 1000 * n
        while kept < PER_SIZE:
            row, extra = recompute_row(n, seed)
            truth.append(row)
            if extra:
                extras[(n, seed)] = extra
            kept += "excluded" not in row
            seed += 1
    probs = check_rows(rows, truth)
    add("rows.json matches independent recomputation of every row and count", not probs, "; ".join(probs[:5]) or f"{len(rows)} of {len(truth)} rows match")
    two_way = [k for k, e in extras.items() if e["kept_by_subsets"] != next(t for t in truth if (t["n"], t["seed"]) == k)["source_kept"]]
    add("kept count agrees between polynomial expansion and subset counting", not two_way, f"{len(extras) - len(two_way)} of {len(extras)} graphs agree")
    excl = [r for r in rows if "excluded" in r]
    add("exclusion count", len(excl) == sum("excluded" in t for t in truth), f"{len(excl)} excluded of {len(rows)} drawn")
    stripped = [{k: v for k, v in p.items() if k != "t"} for p in prog]
    add("progress.jsonl identical to rows.json apart from timestamps", stripped == rows, f"{len(prog)} progress lines, {len(rows)} rows")

    # Recompute the analysis from the recomputed rows, compare with analysis.json.
    re_ana = analysis(truth)
    add("analysis.json matches recomputation (relative tolerance 1e-12)", close(re_ana, ana),
        f"n = 6 mean {re_ana['per_n']['6']['mean']:.6f}, half-width {re_ana['per_n']['6']['halfwidth']:.6f}, rho {re_ana['spearman_rho']:.6f}, p {re_ana['perm_p_one_sided']:.6f}, verdict {re_ana['verdict']}")
    hw6 = re_ana["per_n"]["6"]
    add("identity: ci95 = mean +/- halfwidth for every n",
        all(abs(v["ci95"][0] - (v["mean"] - v["halfwidth"])) < EPS and abs(v["ci95"][1] - (v["mean"] + v["halfwidth"])) < EPS for v in ana["per_n"].values()), "5 sizes")
    add("identity: graphs per n sum to kept rows", sum(v["graphs"] for v in ana["per_n"].values()) == len(rows) - len(excl), f"{len(rows) - len(excl)} kept")
    add("split: control and mechanism rows are exactly the kept rows with n <= 5", ana["mechanism_graphs"] == sum(1 for r in rows if "excluded" not in r and r["n"] <= MECH_MAX_N), f"{ana['mechanism_graphs']} rows")
    add("primary endpoint meets precision floor", hw6["halfwidth"] <= 0.02, f"half-width {hw6['halfwidth']:.4f}")

    # Planted corruptions: each must be rejected by check_rows or the analysis comparison.
    def rejected(bad_rows=None, bad_ana=None):
        r = bad_rows if bad_rows is not None else rows
        a = bad_ana if bad_ana is not None else ana
        return bool(check_rows(r, truth)) or not close(re_ana, a)

    kept_idx = [i for i, r in enumerate(rows) if "excluded" not in r]
    tests = []
    c = copy.deepcopy(rows)
    c[kept_idx[0]], c[kept_idx[1]] = c[kept_idx[1]], c[kept_idx[0]]
    tests.append({"name": "reorder: swap two rows", "rejected": rejected(bad_rows=c)})
    c = copy.deepcopy(rows)
    i6 = next(i for i in kept_idx if rows[i]["n"] == 6)
    c[i6]["removed_share"] += 0.01
    tests.append({"name": "score change: one n = 6 removed_share + 0.01", "rejected": rejected(bad_rows=c)})
    c = copy.deepcopy(ana)
    c["per_n"]["6"]["mean"] += 1e-6
    tests.append({"name": "score change: analysis n = 6 mean + 1e-6", "rejected": rejected(bad_ana=c)})
    c = [r for i, r in enumerate(rows) if i != i6]
    tests.append({"name": "membership change: drop one n = 6 graph", "rejected": rejected(bad_rows=c)})
    c = copy.deepcopy(rows)
    ex = next(i for i, r in enumerate(rows) if "excluded" in r)
    c[ex] = {**truth[kept_idx[0]], "seed": rows[ex]["seed"], "n": rows[ex]["n"]}
    tests.append({"name": "membership change: an excluded graph kept", "rejected": rejected(bad_rows=c)})
    c = copy.deepcopy(rows)
    im = next(i for i in kept_idx if "mechanism_holds" in rows[i])
    c[im]["mechanism_holds"] = not c[im]["mechanism_holds"]
    tests.append({"name": "label flip: mechanism_holds", "rejected": rejected(bad_rows=c)})
    c = copy.deepcopy(rows)
    c[i6]["n"] = 7
    tests.append({"name": "label flip: n label 6 -> 7", "rejected": rejected(bad_rows=c)})
    c = copy.deepcopy(ana)
    c["verdict"] = "refuted"
    tests.append({"name": "label flip: verdict", "rejected": rejected(bad_ana=c)})

    passed = all(ch["ok"] for ch in checks) and all(t["rejected"] for t in tests)
    record = {"validator": "validate/validate_extension.py", "inputs": inputs, "passed": passed,
              "checks": checks, "corruption_tests": tests,
              "recomputed": {"primary_endpoint": hw6["mean"], "primary_ci95": hw6["ci95"],
                             "primary_halfwidth": hw6["halfwidth"], "spearman_rho": re_ana["spearman_rho"],
                             "perm_p_one_sided": re_ana["perm_p_one_sided"], "verdict": re_ana["verdict"],
                             "graphs_drawn": len(truth), "graphs_excluded": sum("excluded" in t for t in truth),
                             "control_rows_zero": sum(1 for t in truth if t.get("control_removed_share") == 0),
                             "mechanism_rows_holding": sum(1 for t in truth if t.get("mechanism_holds") is True),
                             "max_source_coeff_by_n": {str(n): max(t["source_max_coeff"] for t in truth if t["n"] == n and "excluded" not in t) for n in SIZES}}}
    with open(out_path, "x") as f:
        json.dump(record, f, indent=1)
    print(json.dumps({"passed": passed, "failed_checks": [c["name"] for c in checks if not c["ok"]],
                      "corruptions_rejected": sum(t["rejected"] for t in tests), "of": len(tests),
                      "recomputed": record["recomputed"]}, indent=1))


if __name__ == "__main__":
    main()
