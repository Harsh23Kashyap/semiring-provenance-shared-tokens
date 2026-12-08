"""Check an exported proof tree against the seed rule, the published data and claims.json. Exit 1 on any problem.

Usage (from the package folder): python3 website/tools/check_export.py <export.json>
"""
import json
import math
import os
import random
import sys

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def digraph(n, seed):
    rng = random.Random(seed)
    return {(u, v) for u in range(n) for v in range(n) if u != v and rng.random() < 0.5}


def kept_by_subsets(n, edges):
    total = 0
    for mask in range(1 << n):
        prod = 1
        for x in range(n):
            if mask >> x & 1:
                prod *= sum(1 for y in range(n) if y != x and (x, y) not in edges)
            else:
                prod *= sum(1 for y in range(n) if y != x and not mask >> y & 1 and (y, x) in edges)
        total += prod
    return total


def main(path):
    ex = json.load(open(path))
    problems = []
    for key in ("schema", "package_version", "data_sha256", "claim_ids", "graph", "scheme", "proof_tree", "deleted_by_quotient", "row"):
        if key not in ex:
            problems.append(f"missing {key}")
    if problems:
        return problems
    data = json.load(open(os.path.join(PKG, "website", "public", "data.json")))
    if ex["data_sha256"] != data["data_sha256"] or ex["package_version"] != data["package_version"]:
        problems.append("data_sha256 or package_version does not match website/public/data.json")
    ids = {c["id"] for c in json.load(open(os.path.join(PKG, "claims.json")))["claims"]}
    problems += [f"unknown claim id {i}" for i in ex["claim_ids"] if i not in ids]
    n, seed = ex["graph"]["n"], ex["graph"]["seed"]
    edges = digraph(n, seed)
    if {tuple(e) for e in ex["graph"]["edges"]} != edges:
        problems.append("edges do not match the graph regenerated from the seed")
    k = [sum(((x, y) not in edges) + ((y, x) in edges) for y in range(n) if y != x) for x in range(n)]
    raw = math.prod(k)
    kept = kept_by_subsets(n, edges)
    row = ex["row"]
    if row["proof_trees"] != raw or row["kept_source"] != kept or abs(row["removed_share_source"] - (1 - kept / raw)) > 1e-12:
        problems.append(f"row counts differ: recomputed {raw} proof trees, {kept} kept")
    tree = ex["proof_tree"]
    if sorted(t["x"] for t in tree) != list(range(n)):
        problems.append("proof tree must pick exactly one witness per vertex")
    polarity = {}
    clash = False
    for t in tree:
        x, y = t["x"], t["y"]
        valid = (x, y) not in edges if t["negated"] else (y, x) in edges
        owner = x if t["negated"] else y
        if not valid or y == x or t["token_owner"] != owner:
            problems.append(f"witness y={y} is not valid for x={x}")
        if polarity.setdefault(owner, t["negated"]) != t["negated"]:
            clash = True
    expected = clash if ex["scheme"] == "source" else False
    if ex["deleted_by_quotient"] != expected:
        problems.append(f"deleted_by_quotient should be {expected} under the {ex['scheme']} scheme")
    return problems


if __name__ == "__main__":
    found = main(sys.argv[1])
    for p in found:
        print("FAIL", p)
    print("export check", "FAIL" if found else "PASS")
    sys.exit(1 if found else 0)
