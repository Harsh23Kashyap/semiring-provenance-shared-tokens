import math
import os
import sys
from itertools import product

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src"))
import provenance as pv  # noqa: E402


def test_quotient_kills_complementary_pair():
    p, pb = pv.Poly.token("p"), pv.Poly.token("p~")
    assert (p * pb).terms == {}
    assert (pv.Poly.token("p", False) * pv.Poly.token("p~", False)).n_monomials() == 1


def test_fig1_six_monomials():
    poly = pv.evaluate(pv.NO_DOMINANT_NNF, ["a", "b", "c"], pv.fig1_interp)
    assert poly.n_monomials() == 6 and set(poly.terms.values()) == {1}


def test_tautology_two_to_n():
    for n in range(1, 8):
        interp = lambda rel, args, pos: f"p{args[0]}" if pos else f"p{args[0]}~"
        assert pv.evaluate(pv.TAUTOLOGY, list(range(n)), interp).n_monomials() == 2 ** n


def _brute_kept(n, edges):
    """Independent count: enumerate every choice of one witness literal per x and drop choices whose
    source tokens contain a complementary pair."""
    options = []
    for x in range(n):
        opts = []
        for y in range(n):
            if y == x:
                continue
            if (x, y) not in edges:
                opts.append(f"s_{x}~")
            if (y, x) in edges:
                opts.append(f"s_{y}")
        options.append(opts)
    kept = 0
    for choice in product(*options):
        toks = set(choice)
        kept += not any(pv.bar(t) in toks for t in toks)
    return kept


def test_source_kept_matches_brute_force():
    for n in (3, 4, 5):
        for seed in range(500, 506):
            edges = pv.random_digraph(n, seed)
            poly = pv.evaluate(pv.NO_DOMINANT_NNF, list(range(n)), pv.graph_interp(edges, "source"))
            assert poly.coeff_sum() == _brute_kept(n, edges)


def test_raw_sum_is_product_of_k():
    for seed in range(600, 606):
        edges = pv.random_digraph(4, seed)
        raw = pv.evaluate(pv.NO_DOMINANT_NNF, list(range(4)), pv.graph_interp(edges, "source"), quotient=False)
        assert raw.coeff_sum() == math.prod(pv.k_witnesses(4, edges))


def test_runner_refuses_without_seal(tmp_path, monkeypatch):
    import importlib.util
    spec = importlib.util.spec_from_file_location("runner", os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "scripts", "run_experiment.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    monkeypatch.setattr(mod, "check_seal", lambda pkg: ["changed: PROTOCOL.md"])
    import pytest
    with pytest.raises(SystemExit):
        mod.main()
