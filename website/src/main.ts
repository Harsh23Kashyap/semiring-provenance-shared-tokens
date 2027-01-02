import "./base.css";
import "./site.css";
import { loadData, type StudyData } from "./data";
import { downloadJson } from "./export";
import { Playback, reducedMotion } from "./playback";
import { readPrefs, writePrefs } from "./prefs";

interface Graph {
  id: string; n: number; seed: number; edges: [number, number][]; excluded?: string;
  raw?: number; kept?: number; removed_share?: number; max_coeff?: number; monomials?: number; control_removed_share?: number;
}
interface Data extends StudyData { per_n: Record<string, { graphs: number; mean: number; ci95: [number, number] }>; graphs: Graph[]; example: string; }
type Scheme = "source" | "fact";
interface Witness { y: number; literal: string; token: string; neg: boolean; owner: number; }

const PREFS_KEY = "semiring-provenance-prefs";
const status = document.querySelector<HTMLElement>("#status")!;
const errorBox = document.querySelector<HTMLElement>("#error")!;
const app = document.querySelector<HTMLElement>("#app")!;
const V = "abcdefgh";
const fmt = (x: number) => x.toFixed(3);

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

function witnesses(g: Graph, x: number, scheme: Scheme): Witness[] {
  const has = new Set(g.edges.map(([u, v]) => `${u},${v}`));
  const out: Witness[] = [];
  for (let y = 0; y < g.n; y++) {
    if (y === x) continue;
    if (!has.has(`${x},${y}`)) out.push({ y, literal: `not E(${V[x]},${V[y]})`, token: scheme === "source" ? `s${V[x]}̄` : `e${V[x]}${V[y]}̄`, neg: true, owner: x });
    if (has.has(`${y},${x}`)) out.push({ y, literal: `E(${V[y]},${V[x]})`, token: scheme === "source" ? `s${V[y]}` : `e${V[y]}${V[x]}`, neg: false, owner: y });
  }
  return out;
}

function clash(chosen: Witness[], scheme: Scheme): string | null {
  if (scheme === "fact") return null;
  const pol = new Map<number, boolean>();
  for (const w of chosen) {
    if (pol.has(w.owner) && pol.get(w.owner) !== w.neg) return V[w.owner];
    pol.set(w.owner, w.neg);
  }
  return null;
}

function monomial(chosen: Witness[]): string {
  const counts = new Map<string, number>();
  for (const w of chosen) counts.set(w.token, (counts.get(w.token) ?? 0) + 1);
  return [...counts.entries()].sort().map(([t, e]) => (e > 1 ? `${t}^${e}` : t)).join(" · ");
}

function claim(data: StudyData, id: string): string {
  const c = data.claims.find((k) => k.id === id);
  return c ? `${esc(c.text)}<span class="claim-id">${id}</span>` : "";
}

const compactShareChart = matchMedia("(max-width: 760px)");

function chart(data: Data, selected: Graph): string {
  const compact = compactShareChart.matches;
  const W = compact ? 256 : 640;
  const L = compact ? 35 : 48, R = 16, T = 16, B = compact ? 52 : 42, H = compact ? 310 : 300;
  const jitter = compact ? 23 : 44;
  const intervalOffset = compact ? 14 : 34;
  const meanHalfWidth = compact ? 4 : 8;
  const sizes = Object.keys(data.per_n).sort();
  const xs = (i: number) => L + ((i + 0.5) * (W - L - R)) / sizes.length;
  const ys = (v: number) => T + (1 - v) * (H - T - B);
  let s = `<svg class="${compact ? "compact-share" : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="chart-title chart-desc"><title id="chart-title">Removed share per graph by vertex count</title><desc id="chart-desc">One dot per kept graph, 40 per size; the thick line is the mean and the thin line its 95% interval. The selected graph is drawn darker.</desc>`;
  for (const v of [0, 0.5, 1]) s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${ys(v)}" y2="${ys(v)}"/><text x="${L - 8}" y="${ys(v) + 4}" text-anchor="end">${v}</text>`;
  sizes.forEach((n, i) => {
    const gs = data.graphs.filter((g) => String(g.n) === n && g.removed_share !== undefined);
    gs.forEach((g, j) => {
      const dx = ((j * 37) % 41) / 41 - 0.5;
      s += `<circle class="dot${g.id === selected.id ? " sel" : ""}" cx="${xs(i) + dx * jitter}" cy="${ys(g.removed_share!)}" r="${g.id === selected.id ? 5 : compact ? 2 : 3}"/>`;
    });
    const p = data.per_n[n];
    s += `<line class="ci" x1="${xs(i) + intervalOffset}" x2="${xs(i) + intervalOffset}" y1="${ys(p.ci95[0])}" y2="${ys(p.ci95[1])}"/><line class="mean" x1="${xs(i) + intervalOffset - meanHalfWidth}" x2="${xs(i) + intervalOffset + meanHalfWidth}" y1="${ys(p.mean)}" y2="${ys(p.mean)}"/>`;
    s += `<text x="${xs(i)}" y="${H - B + 20}" text-anchor="middle">${compact ? n : `n = ${n}`}</text>`;
  });
  s += `<line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/><text x="${L}" y="${H - 4}">vertices in the digraph</text></svg>`;
  return s;
}

function render(raw: StudyData): void {
  const data = raw as Data;
  if (!Array.isArray(data.graphs) || !data.per_n) throw new Error("unexpected data shape");
  const kept = data.graphs.filter((g) => !g.excluded);
  const prefs = readPrefs(PREFS_KEY, { graph: data.example, scheme: "source" as Scheme });
  let current = kept.find((g) => g.id === prefs.graph) ?? kept.find((g) => g.id === data.example)!;
  let scheme: Scheme = prefs.scheme === "fact" ? "fact" : "source";
  let picks: number[] = [];
  const example = kept.find((g) => g.id === data.example)!;

  compactShareChart.onchange = () => { app.querySelector("#chart")!.innerHTML = chart(data, current); };

  const options = Object.keys(data.per_n).sort().map((n) => `<optgroup label="${n} vertices">${kept.filter((g) => String(g.n) === n).map((g) => `<option value="${g.id}">n = ${g.n}, seed ${g.seed}</option>`).join("")}</optgroup>`).join("");

  app.innerHTML = `
  <section class="split" aria-labelledby="q">
    <div>
      <h1 id="q">Shared provenance tokens and proof counts</h1>
<details class="study-question"><summary>Read the full question</summary><p>When provenance tokens are shared by data source, does the polynomial of a first-order sentence still count its proof trees?</p></details>
      <p>The paper shows that, with one token pair per fact, the polynomial in N[X, X-bar] lists every model-checking proof tree once (its Proposition 11). We shared tokens by source vertex and measured what the quotient p p-bar = 0 then deletes.</p>
      <h2 class="label">Our result, source-shared tokens on 6-vertex digraphs</h2>
      <p class="lead-result">${claim(data, "C1")}</p>
      <h2 class="label">Control, one token pair per fact on 4- and 5-vertex digraphs</h2>
      <p>${claim(data, "C3")}</p>
      <div class="actions"><a href="#bench">Inspect a graph and export its proof tree</a></div>
    </div>
    <div class="sheet" role="region" aria-labelledby="ex-h">
      <h2 id="ex-h" class="label">Saved example: one proof tree of graph ${example.id.replace("n", "n = ").replace("-s", ", seed ")}</h2>
      <div id="example-tally"></div>
    </div>
  </section>

  <section class="split" aria-label="The paper and our study">
    <div>
      <h2>The paper: semiring semantics for first-order logic</h2>
      <p>Grädel and Tannen evaluate first-order sentences in a commutative semiring instead of true and false. Every fact and every negated fact carries a token, sentences are put in negation normal form, and the sentence's value is a polynomial whose monomials are its proof trees. Negation needs dual tokens: p for a fact and p-bar for its negation, with the quotient p p-bar = 0. The same polynomial then answers several questions: how many proofs, the cheapest proof, the confidence of a proof, and which facts it uses.</p>
      <h3>What we reproduced: the paper's printed examples</h3>
      <p>${claim(data, "C6")}</p>
      <p>${claim(data, "C4")}</p>
      <p class="meta">The authors release no code; this is our own standard-library Python implementation.</p>
    </div>
    <div>
      <h2>Our study: tokens shared per source vertex, random digraphs</h2>
      <p>Sentence: "no vertex is dominant", for every x there is a y with not E(x,y) or E(y,x). Under source-shared tokens every fact about an edge out of vertex u carries the token pair su and su-bar, so one proof tree can use su and su-bar together and be deleted.</p>
      <h3>Removed share by size, source-shared tokens</h3>
      <p>${claim(data, "C2")}</p>
      <h3>Merged proofs, source-shared tokens</h3>
      <p>${claim(data, "C5")}</p>
      <h3>Excluded graphs</h3>
      <p>${claim(data, "C8")}</p>
      <h3>Checks on the run</h3>
      <p>${claim(data, "C7")}</p>
    </div>
  </section>

  <section aria-labelledby="chart-h">
    <h2 id="chart-h">Removed share per graph, source-shared tokens, 4 to 8 vertices</h2>
    <div class="chart sheet scroll-region" role="region" aria-label="Removed share chart" tabindex="0" id="chart"></div>
    <p class="meta">Each dot is one kept graph. Removed share = 1 minus kept proof trees over all proof trees.</p>
  </section>

  <section id="bench" aria-labelledby="bench-h">
    <h2 id="bench-h">Graph bench: pick a graph, build a proof tree, see whether the quotient deletes it</h2>
    <div class="bench">
      <div>
        <label class="label" for="graph">Graph (200 kept, from the sealed run)</label>
        <select id="graph">${options}</select>
        <fieldset>
          <legend>Token scheme</legend>
          <label><input type="radio" name="scheme" value="source" data-scheme="source"> Shared per source vertex</label>
          <label><input type="radio" name="scheme" value="fact" data-scheme="fact"> One pair per fact</label>
        </fieldset>
        <div id="facts" class="pair-list"></div>
        <div class="actions">
          <button id="play" type="button" class="quiet">Walk through the vertices</button>
          <button id="pause" type="button" class="quiet">Pause</button>
          <span id="playstate" class="meta" aria-live="polite">paused</span>
        </div>
        <div class="actions"><button id="export" type="button">Export this proof tree</button></div>
        <p class="meta">The export includes the graph, the selected proof tree, the data hash and claim IDs. The repository’s checker rebuilds the graph from its seed.</p>
      </div>
      <div class="sheet">
        <span class="label">Proof tree: one witness y per vertex x</span>
        <ul class="tally" id="tally"></ul>
        <div id="result"></div>
      </div>
    </div>
  </section>

  <section aria-labelledby="more-h">
    <h2 id="more-h">Methods, limits and sources</h2>
    <details><summary>Methods</summary><div>
      <p>Graphs: G(n, 0.5) digraphs, 40 per size for n = 4 to 8, drawn from fixed seeds before the run. For each vertex x, its witnesses are every y with not E(x,y) (token: x's negative token) or E(y,x) (token: y's positive token). A proof tree picks one witness per vertex, so the number of proof trees is the product of the witness counts. A proof tree is deleted when its monomial holds a token and its complement. The protocol, code and lockfile were sealed before the cohort was drawn.</p>
    </div></details>
    <details><summary>Limits</summary><div><p>${claim(data, "C9")}</p></div></details>
    <details><summary>Evidence and claims</summary><div>
      <p>Every study number on this page is read from claims.json through data.json, which is built only from the validated results and checked field by field against them. No model-generated or scraped text appears here, so nothing needed redaction.</p>
    </div></details>
    <details><summary>Sources and licenses</summary><div>
      <p>Paper: Erich Grädel and Val Tannen, "Provenance Analysis and Semiring Semantics for First-Order Logic", <a href="https://arxiv.org/abs/2412.07986v1">arXiv 2412.07986v1</a>, CC BY-NC-ND 4.0. Our code is our own. Design review used the Unslop signs list by Damir Sokolovsky (CC BY 4.0).</p>
    </div></details>
  </section>`;

  const sel = app.querySelector<HTMLSelectElement>("#graph")!;
  const tally = app.querySelector<HTMLElement>("#tally")!;
  const result = app.querySelector<HTMLElement>("#result")!;

  function tallyHtml(g: Graph, sch: Scheme, chosenIdx: number[], editable: boolean): { html: string; chosen: Witness[] } {
    const chosen: Witness[] = [];
    let html = "";
    for (let x = 0; x < g.n; x++) {
      const ws = witnesses(g, x, sch);
      const i = Math.min(chosenIdx[x] ?? 0, ws.length - 1);
      chosen.push(ws[i]);
      const control = editable
        ? `<select data-x="${x}" aria-label="Witness for vertex ${V[x]}">${ws.map((w, j) => `<option value="${j}"${j === i ? " selected" : ""}>y = ${V[w.y]}: ${w.literal}, token ${w.token}</option>`).join("")}</select>`
        : `<span class="mono">y = ${V[ws[i].y]}: ${ws[i].literal}, token ${ws[i].token}</span>`;
      html += `<li data-row="${x}"><span class="vx">x = ${V[x]}, ${ws.length} ${ws.length === 1 ? "witness" : "witnesses"}</span>${control}</li>`;
    }
    return { html, chosen };
  }

  function verdict(chosen: Witness[], sch: Scheme, id = ""): string {
    const c = clash(chosen, sch);
    const mono = monomial(chosen);
    return `<p class="monomial${c ? " struck" : ""}"><span class="label">Monomial</span><span class="terms">${esc(mono)}</span></p>` +
      `<p class="verdict${c ? " struck" : ""}"${id ? ` id="${id}"` : ""}>${c ? `Deleted by the quotient: it holds both s${c} and s${c}̄.` : sch === "fact" ? "Kept: with one token pair per fact no proof tree can hold a token and its complement." : "Kept: no token appears with its complement."}</p>`;
  }

  // Saved example: the first proof tree that the quotient deletes, so the first screen shows the effect.
  {
    const ws = Array.from({ length: example.n }, (_, x) => witnesses(example, x, "source").length);
    let idx = new Array(example.n).fill(0);
    for (let tries = 0; tries < 4096; tries++) {
      const t = tallyHtml(example, "source", idx, false);
      if (clash(t.chosen, "source")) break;
      for (let x = 0; x < example.n; x++) { idx[x]++; if (idx[x] < ws[x]) break; idx[x] = 0; }
    }
    const t = tallyHtml(example, "source", idx, false);
    app.querySelector("#example-tally")!.innerHTML = `<ul class="tally">${t.html}</ul>${verdict(t.chosen, "source")}<p class="meta">This graph: ${example.kept} of ${example.raw} proof trees kept under source-shared tokens.</p>`;
  }

  function facts(g: Graph): string {
    const ctl = g.control_removed_share !== undefined ? `${g.control_removed_share} (measured)` : "not run at this size";
    return `<span class="label">Proof trees</span><span class="mono" id="f-raw">${g.raw}</span>` +
      `<span class="label">Kept, shared per source</span><span class="mono" id="f-kept">${g.kept}</span>` +
      `<span class="label">Removed share, shared per source</span><span class="mono" id="f-share">${fmt(g.removed_share!)}</span>` +
      `<span class="label">Largest coefficient, shared per source</span><span class="mono">${g.max_coeff}</span>` +
      `<span class="label">Removed share, one pair per fact</span><span class="mono" id="f-ctl">${ctl}</span>`;
  }

  let chosen: Witness[] = [];
  function draw(): void {
    sel.value = current.id;
    app.querySelectorAll<HTMLInputElement>("input[name=scheme]").forEach((r) => (r.checked = r.value === scheme));
    app.querySelector("#facts")!.innerHTML = facts(current);
    const t = tallyHtml(current, scheme, picks, true);
    chosen = t.chosen;
    tally.innerHTML = t.html;
    result.innerHTML = verdict(chosen, scheme, "verdict");
    app.querySelector("#chart")!.innerHTML = chart(data, current);
    writePrefs(PREFS_KEY, { graph: current.id, scheme });
  }

  sel.addEventListener("change", () => { current = kept.find((g) => g.id === sel.value) ?? current; picks = []; playback.pause(); playback = makePlayback(); draw(); });
  app.querySelectorAll<HTMLInputElement>("input[name=scheme]").forEach((r) => r.addEventListener("change", () => { scheme = r.value === "fact" ? "fact" : "source"; draw(); }));
  tally.addEventListener("change", (e) => {
    const s = e.target as HTMLSelectElement;
    if (s.dataset.x === undefined) return;
    picks[Number(s.dataset.x)] = Number(s.value);
    const t = tallyHtml(current, scheme, picks, true);
    chosen = t.chosen;
    result.innerHTML = verdict(chosen, scheme, "verdict");
  });

  const playBtn = app.querySelector<HTMLButtonElement>("#play")!;
  const pauseBtn = app.querySelector<HTMLButtonElement>("#pause")!;
  const playState = app.querySelector<HTMLElement>("#playstate")!;
  const makePlayback = () => new Playback(current.n, 900, (i) => {
    tally.querySelectorAll("li").forEach((li) => li.classList.toggle("current", Number((li as HTMLElement).dataset.row) === i));
  }, (st) => { playState.textContent = st; });
  let playback = makePlayback();
  if (reducedMotion.matches) { playBtn.hidden = true; pauseBtn.hidden = true; playState.hidden = true; }
  playBtn.addEventListener("click", () => playback.play());
  pauseBtn.addEventListener("click", () => playback.pause());

  app.querySelector("#export")!.addEventListener("click", () => {
    const c = clash(chosen, scheme);
    downloadJson(`proof-tree-n${current.n}-seed${current.seed}.json`, {
      graph: { n: current.n, seed: current.seed, edges: current.edges },
      scheme,
      proof_tree: chosen.map((w, x) => ({ x, y: w.y, negated: w.neg, token_owner: w.owner })),
      deleted_by_quotient: c !== null,
      row: { proof_trees: current.raw, kept_source: current.kept, removed_share_source: current.removed_share },
    }, data, ["C1", "C3", "C5"]);
  });

  draw();
}

async function start(): Promise<void> {
  status.hidden = false;
  status.setAttribute("aria-busy", "true");
  status.textContent = "Loading saved results";
  errorBox.hidden = true;
  try {
    const data = await loadData();
    render(data);
    app.hidden = false;
    app.setAttribute("data-ready", "");
    status.setAttribute("aria-busy", "false");
    status.textContent = "Saved results loaded";
    status.classList.add("meta");
  } catch {
    status.setAttribute("aria-busy", "false");
    status.textContent = "";
    errorBox.hidden = false;
  }
}

document.querySelector("#retry")!.addEventListener("click", () => void start());
void start();
