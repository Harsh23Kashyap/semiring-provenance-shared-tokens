(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))o(t);new MutationObserver(t=>{for(const a of t)if(a.type==="childList")for(const c of a.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&o(c)}).observe(document,{childList:!0,subtree:!0});function r(t){const a={};return t.integrity&&(a.integrity=t.integrity),t.referrerPolicy&&(a.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?a.credentials="include":t.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function o(t){if(t.ep)return;t.ep=!0;const a=r(t);fetch(t.href,a)}})();async function K(){const n=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!n.ok)throw new Error(`HTTP ${n.status}`);const e=await n.json();if(e.schema!==1||!Array.isArray(e.claims))throw new Error("unexpected data shape");return e}function J(n,e,r,o){const t={schema:1,package_version:r.package_version,data_sha256:r.data_sha256,claim_ids:o,exported_at:new Date().toISOString(),...e},a=new Blob([JSON.stringify(t,null,1)],{type:"application/json"}),c=document.createElement("a");c.href=URL.createObjectURL(a),c.download=n,c.click(),URL.revokeObjectURL(c.href)}const D=window.matchMedia("(prefers-reduced-motion: reduce)");class X{constructor(e,r,o,t){this.steps=e,this.intervalMs=r,this.onStep=o,this.onState=t,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(D.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(e){this.step=Math.max(0,Math.min(e,this.steps-1)),this.onStep(this.step)}stop(e){window.clearInterval(this.timer),this.timer=void 0,this.onState(e)}}function Y(n,e){try{const r=localStorage.getItem(n);if(!r)return e;const o=JSON.parse(r);return typeof o=="object"&&o!==null?{...e,...o}:e}catch{return e}}function V(n,e){try{localStorage.setItem(n,JSON.stringify(e))}catch{}}const H="semiring-provenance-prefs",L=document.querySelector("#status"),I=document.querySelector("#error"),d=document.querySelector("#app"),p="abcdefgh",Q=n=>n.toFixed(3);function W(n){return n.replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e])}function B(n,e,r){const o=new Set(n.edges.map(([a,c])=>`${a},${c}`)),t=[];for(let a=0;a<n.n;a++)a!==e&&(o.has(`${e},${a}`)||t.push({y:a,literal:`not E(${p[e]},${p[a]})`,token:r==="source"?`s${p[e]}̄`:`e${p[e]}${p[a]}̄`,neg:!0,owner:e}),o.has(`${a},${e}`)&&t.push({y:a,literal:`E(${p[a]},${p[e]})`,token:r==="source"?`s${p[a]}`:`e${p[a]}${p[e]}`,neg:!1,owner:a}));return t}function R(n,e){if(e==="fact")return null;const r=new Map;for(const o of n){if(r.has(o.owner)&&r.get(o.owner)!==o.neg)return p[o.owner];r.set(o.owner,o.neg)}return null}function Z(n){const e=new Map;for(const r of n)e.set(r.token,(e.get(r.token)??0)+1);return[...e.entries()].sort().map(([r,o])=>o>1?`${r}^${o}`:r).join(" · ")}function x(n,e){const r=n.claims.find(o=>o.id===e);return r?`${W(r.text)}<span class="claim-id">${e}</span>`:""}const G=matchMedia("(max-width: 760px)");function U(n,e){const r=G.matches,o=r?256:640,t=r?35:48,a=16,c=16,h=r?52:42,q=r?310:300,T=r?23:44,w=r?14:34,O=r?4:8,_=Object.keys(n.per_n).sort(),f=l=>t+(l+.5)*(o-t-a)/_.length,y=l=>c+(1-l)*(q-c-h);let u=`<svg class="${r?"compact-share":""}" viewBox="0 0 ${o} ${q}" role="img" aria-labelledby="chart-title chart-desc"><title id="chart-title">Removed share per graph by vertex count</title><desc id="chart-desc">One dot per kept graph, 40 per size; the thick line is the mean and the thin line its 95% interval. The selected graph is drawn darker.</desc>`;for(const l of[0,.5,1])u+=`<line class="grid" x1="${t}" x2="${o-a}" y1="${y(l)}" y2="${y(l)}"/><text x="${t-8}" y="${y(l)+4}" text-anchor="end">${l}</text>`;return _.forEach((l,$)=>{n.graphs.filter(b=>String(b.n)===l&&b.removed_share!==void 0).forEach((b,M)=>{const s=M*37%41/41-.5;u+=`<circle class="dot${b.id===e.id?" sel":""}" cx="${f($)+s*T}" cy="${y(b.removed_share)}" r="${b.id===e.id?5:r?2:3}"/>`});const C=n.per_n[l];u+=`<line class="ci" x1="${f($)+w}" x2="${f($)+w}" y1="${y(C.ci95[0])}" y2="${y(C.ci95[1])}"/><line class="mean" x1="${f($)+w-O}" x2="${f($)+w+O}" y1="${y(C.mean)}" y2="${y(C.mean)}"/>`,u+=`<text x="${f($)}" y="${q-h+20}" text-anchor="middle">${r?l:`n = ${l}`}</text>`}),u+=`<line class="axis" x1="${t}" x2="${t}" y1="${c}" y2="${q-h}"/><text x="${t}" y="${q-4}">vertices in the digraph</text></svg>`,u}function ee(n){const e=n;if(!Array.isArray(e.graphs)||!e.per_n)throw new Error("unexpected data shape");const r=e.graphs.filter(s=>!s.excluded),o=Y(H,{graph:e.example,scheme:"source"});let t=r.find(s=>s.id===o.graph)??r.find(s=>s.id===e.example),a=o.scheme==="fact"?"fact":"source",c=[];const h=r.find(s=>s.id===e.example);G.onchange=()=>{d.querySelector("#chart").innerHTML=U(e,t)};const q=Object.keys(e.per_n).sort().map(s=>`<optgroup label="${s} vertices">${r.filter(i=>String(i.n)===s).map(i=>`<option value="${i.id}">n = ${i.n}, seed ${i.seed}</option>`).join("")}</optgroup>`).join("");d.innerHTML=`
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
    <div class="sheet" role="region" aria-labelledby="ex-h">
      <h2 id="ex-h" class="label">Saved example: one proof tree of graph ${h.id.replace("n","n = ").replace("-s",", seed ")}</h2>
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
        <select id="graph">${q}</select>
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
    <details><summary>Limits</summary><div><p>${x(e,"C9")}</p></div></details>
    <details><summary>Evidence and claims</summary><div>
      <p>Every study number on this page is read from claims.json through data.json, which is built only from the validated results and checked field by field against them. No model-generated or scraped text appears here, so nothing needed redaction.</p>
    </div></details>
    <details><summary>Sources and licenses</summary><div>
      <p>Paper: Erich Grädel and Val Tannen, "Provenance Analysis and Semiring Semantics for First-Order Logic", <a href="https://arxiv.org/abs/2412.07986v1">arXiv 2412.07986v1</a>, CC BY-NC-ND 4.0. Our code is our own. Design review used the Unslop signs list by Damir Sokolovsky (CC BY 4.0).</p>
    </div></details>
  </section>`;const T=d.querySelector("#graph"),w=d.querySelector("#tally"),O=d.querySelector("#result");function _(s,i,v,m){const k=[];let g="";for(let S=0;S<s.n;S++){const E=B(s,S,i),j=Math.min(v[S]??0,E.length-1);k.push(E[j]);const F=m?`<select data-x="${S}" aria-label="Witness for vertex ${p[S]}">${E.map((P,N)=>`<option value="${N}"${N===j?" selected":""}>y = ${p[P.y]}: ${P.literal}, token ${P.token}</option>`).join("")}</select>`:`<span class="mono">y = ${p[E[j].y]}: ${E[j].literal}, token ${E[j].token}</span>`;g+=`<li data-row="${S}"><span class="vx">x = ${p[S]}, ${E.length} ${E.length===1?"witness":"witnesses"}</span>${F}</li>`}return{html:g,chosen:k}}function f(s,i,v=""){const m=R(s,i),k=Z(s);return`<p class="monomial${m?" struck":""}"><span class="label">Monomial</span><span class="terms">${W(k)}</span></p><p class="verdict${m?" struck":""}"${v?` id="${v}"`:""}>${m?`Deleted by the quotient: it holds both s${m} and s${m}̄.`:i==="fact"?"Kept: with one token pair per fact no proof tree can hold a token and its complement.":"Kept: no token appears with its complement."}</p>`}{const s=Array.from({length:h.n},(m,k)=>B(h,k,"source").length);let i=new Array(h.n).fill(0);for(let m=0;m<4096;m++){const k=_(h,"source",i,!1);if(R(k.chosen,"source"))break;for(let g=0;g<h.n&&(i[g]++,!(i[g]<s[g]));g++)i[g]=0}const v=_(h,"source",i,!1);d.querySelector("#example-tally").innerHTML=`<ul class="tally">${v.html}</ul>${f(v.chosen,"source")}<p class="meta">This graph: ${h.kept} of ${h.raw} proof trees kept under source-shared tokens.</p>`}function y(s){const i=s.control_removed_share!==void 0?`${s.control_removed_share} (measured)`:"not run at this size";return`<span class="label">Proof trees</span><span class="mono" id="f-raw">${s.raw}</span><span class="label">Kept, shared per source</span><span class="mono" id="f-kept">${s.kept}</span><span class="label">Removed share, shared per source</span><span class="mono" id="f-share">${Q(s.removed_share)}</span><span class="label">Largest coefficient, shared per source</span><span class="mono">${s.max_coeff}</span><span class="label">Removed share, one pair per fact</span><span class="mono" id="f-ctl">${i}</span>`}let u=[];function l(){T.value=t.id,d.querySelectorAll("input[name=scheme]").forEach(i=>i.checked=i.value===a),d.querySelector("#facts").innerHTML=y(t);const s=_(t,a,c,!0);u=s.chosen,w.innerHTML=s.html,O.innerHTML=f(u,a,"verdict"),d.querySelector("#chart").innerHTML=U(e,t),V(H,{graph:t.id,scheme:a})}T.addEventListener("change",()=>{t=r.find(s=>s.id===T.value)??t,c=[],M.pause(),M=b(),l()}),d.querySelectorAll("input[name=scheme]").forEach(s=>s.addEventListener("change",()=>{a=s.value==="fact"?"fact":"source",l()})),w.addEventListener("change",s=>{const i=s.target;if(i.dataset.x===void 0)return;c[Number(i.dataset.x)]=Number(i.value),u=_(t,a,c,!0).chosen,O.innerHTML=f(u,a,"verdict")});const $=d.querySelector("#play"),A=d.querySelector("#pause"),C=d.querySelector("#playstate"),b=()=>new X(t.n,900,s=>{w.querySelectorAll("li").forEach(i=>i.classList.toggle("current",Number(i.dataset.row)===s))},s=>{C.textContent=s});let M=b();D.matches&&($.hidden=!0,A.hidden=!0,C.hidden=!0),$.addEventListener("click",()=>M.play()),A.addEventListener("click",()=>M.pause()),d.querySelector("#export").addEventListener("click",()=>{const s=R(u,a);J(`proof-tree-n${t.n}-seed${t.seed}.json`,{graph:{n:t.n,seed:t.seed,edges:t.edges},scheme:a,proof_tree:u.map((i,v)=>({x:v,y:i.y,negated:i.neg,token_owner:i.owner})),deleted_by_quotient:s!==null,row:{proof_trees:t.raw,kept_source:t.kept,removed_share_source:t.removed_share}},e,["C1","C3","C5"])}),l()}async function z(){L.hidden=!1,L.setAttribute("aria-busy","true"),L.textContent="Loading saved results",I.hidden=!0;try{const n=await K();ee(n),d.hidden=!1,d.setAttribute("data-ready",""),L.setAttribute("aria-busy","false"),L.textContent="Saved results loaded",L.classList.add("meta")}catch{L.setAttribute("aria-busy","false"),L.textContent="",I.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{z()});z();
