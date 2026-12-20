(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))i(t);new MutationObserver(t=>{for(const r of t)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&i(l)}).observe(document,{childList:!0,subtree:!0});function n(t){const r={};return t.integrity&&(r.integrity=t.integrity),t.referrerPolicy&&(r.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?r.credentials="include":t.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(t){if(t.ep)return;t.ep=!0;const r=n(t);fetch(t.href,r)}})();async function G(){const a=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!a.ok)throw new Error(`HTTP ${a.status}`);const e=await a.json();if(e.schema!==1||!Array.isArray(e.claims))throw new Error("unexpected data shape");return e}function z(a,e,n,i){const t={schema:1,package_version:n.package_version,data_sha256:n.data_sha256,claim_ids:i,exported_at:new Date().toISOString(),...e},r=new Blob([JSON.stringify(t,null,1)],{type:"application/json"}),l=document.createElement("a");l.href=URL.createObjectURL(r),l.download=a,l.click(),URL.revokeObjectURL(l.href)}const W=window.matchMedia("(prefers-reduced-motion: reduce)");class K{constructor(e,n,i,t){this.steps=e,this.intervalMs=n,this.onStep=i,this.onState=t,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(W.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(e){this.step=Math.max(0,Math.min(e,this.steps-1)),this.onStep(this.step)}stop(e){window.clearInterval(this.timer),this.timer=void 0,this.onState(e)}}function J(a,e){try{const n=localStorage.getItem(a);if(!n)return e;const i=JSON.parse(n);return typeof i=="object"&&i!==null?{...e,...i}:e}catch{return e}}function X(a,e){try{localStorage.setItem(a,JSON.stringify(e))}catch{}}const N="semiring-provenance-prefs",E=document.querySelector("#status"),B=document.querySelector("#error"),d=document.querySelector("#app"),p="abcdefgh",Y=a=>a.toFixed(3);function U(a){return a.replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e])}function I(a,e,n){const i=new Set(a.edges.map(([r,l])=>`${r},${l}`)),t=[];for(let r=0;r<a.n;r++)r!==e&&(i.has(`${e},${r}`)||t.push({y:r,literal:`not E(${p[e]},${p[r]})`,token:n==="source"?`s${p[e]}̄`:`e${p[e]}${p[r]}̄`,neg:!0,owner:e}),i.has(`${r},${e}`)&&t.push({y:r,literal:`E(${p[r]},${p[e]})`,token:n==="source"?`s${p[r]}`:`e${p[r]}${p[e]}`,neg:!1,owner:r}));return t}function j(a,e){if(e==="fact")return null;const n=new Map;for(const i of a){if(n.has(i.owner)&&n.get(i.owner)!==i.neg)return p[i.owner];n.set(i.owner,i.neg)}return null}function V(a){const e=new Map;for(const n of a)e.set(n.token,(e.get(n.token)??0)+1);return[...e.entries()].sort().map(([n,i])=>i>1?`${n}^${i}`:n).join(" · ")}function x(a,e){const n=a.claims.find(i=>i.id===e);return n?`${U(n.text)}<span class="claim-id">${e}</span>`:""}function Q(a,e){const _=Object.keys(a.per_n).sort(),y=c=>48+(c+.5)*576/_.length,h=c=>16+(1-c)*244;let g='<svg viewBox="0 0 640 300" role="img" aria-labelledby="chart-title chart-desc"><title id="chart-title">Removed share per graph by vertex count</title><desc id="chart-desc">One dot per kept graph, 40 per size; the thick line is the mean and the thin line its 95% interval. The selected graph is drawn darker.</desc>';for(const c of[0,.5,1])g+=`<line class="grid" x1="48" x2="624" y1="${h(c)}" y2="${h(c)}"/><text x="40" y="${h(c)+4}" text-anchor="end">${c}</text>`;return _.forEach((c,v)=>{a.graphs.filter(b=>String(b.n)===c&&b.removed_share!==void 0).forEach((b,T)=>{const C=T*37%41/41-.5;g+=`<circle class="dot${b.id===e.id?" sel":""}" cx="${y(v)+C*44}" cy="${h(b.removed_share)}" r="${b.id===e.id?5:3}"/>`});const u=a.per_n[c];g+=`<line class="ci" x1="${y(v)+34}" x2="${y(v)+34}" y1="${h(u.ci95[0])}" y2="${h(u.ci95[1])}"/><line class="mean" x1="${y(v)+26}" x2="${y(v)+42}" y1="${h(u.mean)}" y2="${h(u.mean)}"/>`,g+=`<text x="${y(v)}" y="280" text-anchor="middle">n = ${c}</text>`}),g+='<line class="axis" x1="48" x2="48" y1="16" y2="260"/><text x="48" y="296">vertices in the digraph</text></svg>',g}function Z(a){const e=a;if(!Array.isArray(e.graphs)||!e.per_n)throw new Error("unexpected data shape");const n=e.graphs.filter(s=>!s.excluded),i=J(N,{graph:e.example,scheme:"source"});let t=n.find(s=>s.id===i.graph)??n.find(s=>s.id===e.example),r=i.scheme==="fact"?"fact":"source",l=[];const f=n.find(s=>s.id===e.example),_=Object.keys(e.per_n).sort().map(s=>`<optgroup label="${s} vertices">${n.filter(o=>String(o.n)===s).map(o=>`<option value="${o.id}">n = ${o.n}, seed ${o.seed}</option>`).join("")}</optgroup>`).join("");d.innerHTML=`
  <section class="split" aria-labelledby="q">
    <div>
      <h1 id="q">Shared provenance tokens and proof counts</h1>
<details class="study-question"><summary>Read the full question</summary><p>When provenance tokens are shared by data source, does the polynomial of a first-order sentence still count its proof trees?</p></details>
      <p>The paper shows that, with one token pair per fact, the polynomial in N[X, X-bar] lists every model-checking proof tree once (its Proposition 11). We shared tokens by source vertex and measured what the quotient p p-bar = 0 then deletes.</p>
      <h2 class="label">Our result, source-shared tokens on 6-vertex digraphs</h2>
      <p class="lead-result">${x(e,"C1")}</p>
      <h2 class="label">Control, one token pair per fact on 4- and 5-vertex digraphs</h2>
      <p>${x(e,"C3")}</p>
      <div class="actions"><a href="#bench">Inspect a graph and export its proof tree</a></div>
    </div>
    <div class="sheet" aria-labelledby="ex-h">
      <h2 id="ex-h" class="label">Saved example: one proof tree of graph ${f.id.replace("n","n = ").replace("-s",", seed ")}</h2>
      <div id="example-tally"></div>
    </div>
  </section>

  <section class="split" aria-label="The paper and our study">
    <div>
      <h2>The paper: semiring semantics for first-order logic</h2>
      <p>Grädel and Tannen evaluate first-order sentences in a commutative semiring instead of true and false. Every fact and every negated fact carries a token, sentences are put in negation normal form, and the sentence's value is a polynomial whose monomials are its proof trees. Negation needs dual tokens: p for a fact and p-bar for its negation, with the quotient p p-bar = 0. The same polynomial then answers several questions: how many proofs, the cheapest proof, the confidence of a proof, and which facts it uses.</p>
      <h3>What we reproduced: the paper's printed examples</h3>
      <p>${x(e,"C6")}</p>
      <p>${x(e,"C4")}</p>
      <p class="meta">The authors release no code; this is our own standard-library Python implementation.</p>
    </div>
    <div>
      <h2>Our study: tokens shared per source vertex, random digraphs</h2>
      <p>Sentence: "no vertex is dominant", for every x there is a y with not E(x,y) or E(y,x). Under source-shared tokens every fact about an edge out of vertex u carries the token pair su and su-bar, so one proof tree can use su and su-bar together and be deleted.</p>
      <h3>Removed share by size, source-shared tokens</h3>
      <p>${x(e,"C2")}</p>
      <h3>Merged proofs, source-shared tokens</h3>
      <p>${x(e,"C5")}</p>
      <h3>Excluded graphs</h3>
      <p>${x(e,"C8")}</p>
      <h3>Checks on the run</h3>
      <p>${x(e,"C7")}</p>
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
        <select id="graph">${_}</select>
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
        <p class="meta">The export carries the graph, the chosen proof tree, the data hash and the claim ids. Check it with <code>python3 website/tools/check_export.py FILE</code>, which rebuilds the graph from its seed.</p>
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
    <details><summary>Limits</summary><div><p>${x(e,"C9")}</p></div></details>
    <details><summary>Evidence and claims</summary><div>
      <p>Every study number on this page is read from claims.json through data.json, which is built only from the validated results and checked field by field against them. No model-generated or scraped text appears here, so nothing needed redaction.</p>
    </div></details>
    <details><summary>Sources and licenses</summary><div>
      <p>Paper: Erich Grädel and Val Tannen, "Provenance Analysis and Semiring Semantics for First-Order Logic", <a href="https://arxiv.org/abs/2412.07986v1">arXiv 2412.07986v1</a>, CC BY-NC-ND 4.0. Our code is our own. Design review used the Unslop signs list by Damir Sokolovsky (CC BY 4.0).</p>
    </div></details>
  </section>`;const y=d.querySelector("#graph"),h=d.querySelector("#tally"),g=d.querySelector("#result");function c(s,o,$,m){const k=[];let w="";for(let S=0;S<s.n;S++){const L=I(s,S,o),q=Math.min($[S]??0,L.length-1);k.push(L[q]);const F=m?`<select data-x="${S}" aria-label="Witness for vertex ${p[S]}">${L.map((O,H)=>`<option value="${H}"${H===q?" selected":""}>y = ${p[O.y]}: ${O.literal}, token ${O.token}</option>`).join("")}</select>`:`<span class="mono">y = ${p[L[q].y]}: ${L[q].literal}, token ${L[q].token}</span>`;w+=`<li data-row="${S}"><span class="vx">x = ${p[S]}, ${L.length} ${L.length===1?"witness":"witnesses"}</span>${F}</li>`}return{html:w,chosen:k}}function v(s,o,$=""){const m=j(s,o),k=V(s);return`<p class="monomial${m?" struck":""}"><span class="label">Monomial</span><span class="terms">${U(k)}</span></p><p class="verdict${m?" struck":""}"${$?` id="${$}"`:""}>${m?`Deleted by the quotient: it holds both s${m} and s${m}̄.`:o==="fact"?"Kept: with one token pair per fact no proof tree can hold a token and its complement.":"Kept: no token appears with its complement."}</p>`}{const s=Array.from({length:f.n},(m,k)=>I(f,k,"source").length);let o=new Array(f.n).fill(0);for(let m=0;m<4096;m++){const k=c(f,"source",o,!1);if(j(k.chosen,"source"))break;for(let w=0;w<f.n&&(o[w]++,!(o[w]<s[w]));w++)o[w]=0}const $=c(f,"source",o,!1);d.querySelector("#example-tally").innerHTML=`<ul class="tally">${$.html}</ul>${v($.chosen,"source")}<p class="meta">This graph: ${f.kept} of ${f.raw} proof trees kept under source-shared tokens.</p>`}function R(s){const o=s.control_removed_share!==void 0?`${s.control_removed_share} (measured)`:"not run at this size";return`<span class="label">Proof trees</span><span class="mono" id="f-raw">${s.raw}</span><span class="label">Kept, shared per source</span><span class="mono" id="f-kept">${s.kept}</span><span class="label">Removed share, shared per source</span><span class="mono" id="f-share">${Y(s.removed_share)}</span><span class="label">Largest coefficient, shared per source</span><span class="mono">${s.max_coeff}</span><span class="label">Removed share, one pair per fact</span><span class="mono" id="f-ctl">${o}</span>`}let u=[];function b(){y.value=t.id,d.querySelectorAll("input[name=scheme]").forEach(o=>o.checked=o.value===r),d.querySelector("#facts").innerHTML=R(t);const s=c(t,r,l,!0);u=s.chosen,h.innerHTML=s.html,g.innerHTML=v(u,r,"verdict"),d.querySelector("#chart").innerHTML=Q(e,t),X(N,{graph:t.id,scheme:r})}y.addEventListener("change",()=>{t=n.find(s=>s.id===y.value)??t,l=[],M.pause(),M=P(),b()}),d.querySelectorAll("input[name=scheme]").forEach(s=>s.addEventListener("change",()=>{r=s.value==="fact"?"fact":"source",b()})),h.addEventListener("change",s=>{const o=s.target;if(o.dataset.x===void 0)return;l[Number(o.dataset.x)]=Number(o.value),u=c(t,r,l,!0).chosen,g.innerHTML=v(u,r,"verdict")});const T=d.querySelector("#play"),C=d.querySelector("#pause"),A=d.querySelector("#playstate"),P=()=>new K(t.n,900,s=>{h.querySelectorAll("li").forEach(o=>o.classList.toggle("current",Number(o.dataset.row)===s))},s=>{A.textContent=s});let M=P();W.matches&&(T.hidden=!0,C.hidden=!0,A.hidden=!0),T.addEventListener("click",()=>M.play()),C.addEventListener("click",()=>M.pause()),d.querySelector("#export").addEventListener("click",()=>{const s=j(u,r);z(`proof-tree-n${t.n}-seed${t.seed}.json`,{graph:{n:t.n,seed:t.seed,edges:t.edges},scheme:r,proof_tree:u.map((o,$)=>({x:$,y:o.y,negated:o.neg,token_owner:o.owner})),deleted_by_quotient:s!==null,row:{proof_trees:t.raw,kept_source:t.kept,removed_share_source:t.removed_share}},e,["C1","C3","C5"])}),b()}async function D(){E.hidden=!1,E.setAttribute("aria-busy","true"),E.textContent="Loading saved results",B.hidden=!0;try{const a=await G();Z(a),d.hidden=!1,d.setAttribute("data-ready",""),E.setAttribute("aria-busy","false"),E.textContent="Saved results loaded",E.classList.add("meta")}catch{E.setAttribute("aria-busy","false"),E.textContent="",B.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{D()});D();
