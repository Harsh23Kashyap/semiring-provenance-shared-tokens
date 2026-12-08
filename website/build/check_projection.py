"""Compare every field in dist/data.json back to claims.json and results/. Exit 1 on any difference."""
import json
import os
import sys

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DIST = os.path.join(os.path.dirname(__file__), "..", "dist", "data.json")


def main():
    data = json.load(open(DIST))
    claims = {c["id"]: c for c in json.load(open(os.path.join(PKG, "claims.json")))["claims"]}
    rows = {(r["n"], r["seed"]): r for r in json.load(open(os.path.join(PKG, "results", "experiment", "rows.json")))}
    analysis = json.load(open(os.path.join(PKG, "results", "experiment", "analysis.json")))
    problems = []
    for c in data["claims"]:
        src = claims.get(c["id"])
        if not src:
            problems.append(f"claim {c['id']} not in claims.json")
        elif src["text"] != c["text"] or src["display_values"] != c["display_values"]:
            problems.append(f"claim {c['id']} differs from claims.json")
    for n, v in data["per_n"].items():
        a = analysis["per_n"][n]
        if any(v[k] != a[k] for k in ("graphs", "mean", "ci95")):
            problems.append(f"per_n {n} differs from analysis.json")
    if len(data["graphs"]) != len(rows):
        problems.append("graph count differs from rows.json")
    fields = {"raw": "proof_trees_raw", "kept": "source_kept", "removed_share": "removed_share", "max_coeff": "source_max_coeff",
              "monomials": "source_monomials", "control_removed_share": "control_removed_share"}
    for g in data["graphs"]:
        r = rows.get((g["n"], g["seed"]))
        if r is None:
            problems.append(f"graph {g['id']} not in rows.json")
            continue
        if ("excluded" in g) != ("excluded" in r):
            problems.append(f"graph {g['id']} exclusion differs")
        if "excluded" not in r and len(g["edges"]) != r["edges"]:
            problems.append(f"graph {g['id']} edge count differs")
        for mine, theirs in fields.items():
            if (mine in g or theirs in r and "excluded" not in r) and g.get(mine) != r.get(theirs):
                problems.append(f"graph {g['id']} field {mine} differs")
    for p in problems:
        print("FAIL", p)
    print("projection check", "FAIL" if problems else "PASS")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
