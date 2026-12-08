# Exposure ledger

What was looked at before the seal, so the sealed cohort stays unseen.

- 2026-12-06, baseline: Fig. 1 model, the Section 4.2 variant, the tautology for n = 1 to 16, and 21 random digraphs for the existential sentence (seeds 1200 to 1802, n = 2 to 8). Paper targets only.
- 2026-12-06, development slice: random digraphs with seeds 0 to 9 at n = 4, 5 and 6 (30 graphs, 29 eligible). Removed share and mechanism check computed; see results/dev/dev_power.json.
- Sealed cohort seeds start at 104000 (n = 4) to 108000 (n = 8) and were not generated before the seal.
- 2026-12-06, runner smoke test (not saved): seed 7 at n = 8 and n = 5, both outside the sealed cohort; removed share 0.894 and 0.625, runtime 0.25 s for both.
