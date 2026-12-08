"""Write public/data.json from validated results only. Fails if a validation did not pass or its input hash changed."""
import hashlib
import importlib.util
import json
import math
import os

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "data.json")
EXAMPLE = (4, 104000)


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def validator():
    spec = importlib.util.spec_from_file_location("validate_extension", os.path.join(PKG, "validate", "validate_extension.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def graphs(rows, val):
    # Edges are regenerated from each seed by the independent validator's rule and checked against rows.json.
    out = []
    for r in rows:
        edges = sorted(val.digraph(r["n"], r["seed"]))
        n = r["n"]
        k = [sum(((x, y) not in edges) + ((y, x) in edges) for y in range(n) if y != x) for x in range(n)]
        g = {"id": f"n{n}-s{r['seed']}", "n": n, "seed": r["seed"], "edges": [list(e) for e in edges]}
        if "excluded" in r:
            assert math.prod(k) == 0
            g["excluded"] = r["excluded"]
        else:
            assert len(edges) == r["edges"] and math.prod(k) == r["proof_trees_raw"]
            assert val.kept_by_subsets(n, set(edges)) == r["source_kept"]
            g.update({"raw": r["proof_trees_raw"], "kept": r["source_kept"], "removed_share": r["removed_share"],
                      "max_coeff": r["source_max_coeff"], "monomials": r["source_monomials"]})
            if "control_removed_share" in r:
                g["control_removed_share"] = r["control_removed_share"]
        out.append(g)
    return out


def main():
    validations = [f for f in os.listdir(os.path.join(PKG, "results")) if f.endswith("-validation.json")]
    assert validations, "no validation results"
    for name in validations:
        rec = json.load(open(os.path.join(PKG, "results", name)))
        assert rec["passed"] is True, f"{name} did not pass"
        for rel, digest in rec["inputs"].items():
            assert sha256(os.path.join(PKG, rel)) == digest, f"{rel} changed after {name}"
    claims = json.load(open(os.path.join(PKG, "claims.json")))["claims"]
    rows = json.load(open(os.path.join(PKG, "results", "experiment", "rows.json")))
    analysis = json.load(open(os.path.join(PKG, "results", "experiment", "analysis.json")))
    data = {"schema": 1, "package_version": "1.0.0", "claims": [{k: c[k] for k in ("id", "text", "display_values")} for c in claims]}
    data["per_n"] = {n: {k: v[k] for k in ("graphs", "mean", "ci95")} for n, v in analysis["per_n"].items()}
    data["graphs"] = graphs(rows, validator())
    data["example"] = f"n{EXAMPLE[0]}-s{EXAMPLE[1]}"
    body = json.dumps(data, sort_keys=True)
    data["data_sha256"] = hashlib.sha256(body.encode()).hexdigest()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(data, f, indent=1)
    print("wrote", os.path.relpath(OUT, PKG), len(data["graphs"]), "graphs")


if __name__ == "__main__":
    main()
