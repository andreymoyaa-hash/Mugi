"""gallery.py <raiz art-development> · genera gallery/index.html (sin servidor, funciona con file://)"""
import os, sys, json, glob

ROOT = sys.argv[1] if len(sys.argv) > 1 else "/home/user/ad/out"
BG = os.path.join(ROOT, "backgrounds")
# modo artefacto: index en la raíz de DEST, imágenes bajo bg/, sin enlaces a capas sueltas
ART = "--artifact" in sys.argv
DEST = sys.argv[sys.argv.index("--artifact") + 1] if ART else None
PREFIX = "bg/" if ART else "../backgrounds/"
STYLE = {"A": "Autenticidad", "B": "Cinematográfica", "C": "Aventura mágica", "D": "Exploración RPG", "E": "Premium"}

locs = []
for ld in sorted(glob.glob(os.path.join(BG, "location-*"))):
    lj = os.path.join(ld, "location.json")
    if not os.path.exists(lj):
        continue
    L = json.load(open(lj))
    q = json.load(open(os.path.join(ld, "quality-report.json"))) if os.path.exists(os.path.join(ld, "quality-report.json")) else {}
    props = []
    for pd in sorted(glob.glob(os.path.join(ld, "proposal-*"))):
        m = json.load(open(os.path.join(pd, "metadata.json")))
        rel = PREFIX + os.path.basename(ld) + "/" + os.path.basename(pd) + "/"
        f = m["files"]
        props.append({
            "p": m["proposal"], "title": m.get("title"), "style": m.get("style"), "desc": m.get("description"),
            "time": m.get("time"), "weather": m.get("weather"), "palette": m.get("palette", []),
            "size": m.get("size_2x"), "layers": m.get("layers", []), "anims": [a["name"] for a in m.get("animations", [])],
            "q": m.get("quality"),
            "img": {"main": rel + f["optimized"], "mugi": rel + f["preview"], "map": rel + f["map"], "layers": rel + f["layers_sheet"],
                    "combat": rel + f.get("combat", f["preview"]), "lost": rel + m["variants"]["sin_tinta"],
                    "rest": rel + m["variants"]["restaurada"], "orig": rel + f["original"]},
            "layer_files": [] if ART else [rel + "layers/" + k + ".png" for k in m.get("layers", [])],
        })
    L["proposals"] = props
    L["recommended"] = q.get("recommended", "").upper() if q else None
    locs.append(L)

data = {"locations": locs, "styles": STYLE}
gdir = DEST if ART else os.path.join(ROOT, "gallery")
os.makedirs(gdir, exist_ok=True)
import base64
if ART:
    for f in glob.glob(os.path.join(gdir, "bg-*.js")):
        os.remove(f)
    for L in locs:
        parts = []
        for p in L["proposals"]:
            for k, v in p["img"].items():
                src = os.path.join(BG, v[len(PREFIX):])
                mime = "image/webp" if v.endswith(".webp") else "image/png"
                b = base64.b64encode(open(src, "rb").read()).decode()
                parts.append(json.dumps(v) + ':"data:' + mime + ';base64,' + b + '"')
        with open(os.path.join(gdir, "bg-" + L["id"] + ".js"), "w") as fh:
            fh.write("Object.assign(window.IMG,{" + ",".join(parts) + "});window.IMG_DONE(" + json.dumps(L["id"]) + ");\n")
    data["artifact"] = True
with open(os.path.join(gdir, "data.js"), "w") as fh:
    fh.write("window.GALLERY = " + json.dumps(data, ensure_ascii=False) + ";\n")

HTML = r"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mugi · propuestas de escenarios</title>
<meta name="claude:search" content="Galería de propuestas de fondos en pixel art para un juego educativo de japonés, organizada por región y capítulo de un viaje por Japón. Cada lugar tiene cinco propuestas que se amplían, se comparan lado a lado y se marcan como favoritas, con vistas de escala, combate, mapa de juego, capas y estados sin tinta y restaurado.">
<style>
:root{--bg:#161F2B;--panel:#223143;--panel2:#1B2736;--text:#F4F1E9;--muted:#AEB8C6;--mint:#8ED9CB;--warm:#EAA078;--lav:#AEA0C9;--line:#33465C}
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--text);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans JP",sans-serif}
a{color:var(--mint)}
header{position:sticky;top:0;z-index:20;background:rgba(22,31,43,.96);border-bottom:1px solid var(--line);padding:12px 18px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
header h1{font-size:17px;margin:0 12px 0 0;font-weight:650}
header .sp{flex:1}
select,input,button{font:inherit;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:7px 10px}
button{cursor:pointer}
button.primary{background:var(--mint);color:#13202B;border-color:var(--mint);font-weight:650}
button:hover{border-color:var(--mint)}
main{max-width:1500px;margin:0 auto;padding:18px}
.intro{color:var(--muted);margin:4px 0 18px;max-width:900px}
h2.region{margin:28px 0 8px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:var(--warm)}
section.loc{background:var(--panel2);border:1px solid var(--line);border-radius:14px;padding:16px;margin:14px 0}
.lochead{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:baseline}
.lochead h3{margin:0;font-size:19px}
.lochead .ja{color:var(--lav);font-size:17px}
.lochead .ch{color:var(--muted);font-size:13px}
.lochead .fav{margin-left:auto;font-size:13px;color:var(--mint)}
.summary{color:var(--muted);margin:6px 0 8px;max-width:1000px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.chip{background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:13px}
.chip b{color:var(--mint);font-weight:600}
details{margin:6px 0;color:var(--muted);font-size:13px}
details summary{cursor:pointer;color:var(--text)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px;margin-top:10px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.card.rec{border-color:var(--warm)}
.card.isfav{outline:2px solid var(--mint)}
.thumb{position:relative;cursor:zoom-in;background:#0d131b;aspect-ratio:1280/540}
.thumb img{width:100%;height:100%;object-fit:cover;image-rendering:pixelated;display:block}
.badge{position:absolute;top:6px;left:6px;background:rgba(13,19,27,.85);border-radius:6px;padding:2px 7px;font-size:12px;font-weight:650}
.badge.recb{left:auto;right:6px;background:var(--warm);color:#1b1410}
.body{padding:10px 12px;display:flex;flex-direction:column;gap:6px;flex:1}
.body .t{font-weight:650}
.body .st{font-size:12px;color:var(--mint)}
.body .d{font-size:13px;color:var(--muted)}
.pal{display:flex;gap:2px}
.pal span{flex:1;height:10px;border-radius:2px}
.score{font-size:12px;color:var(--muted)}
.score b{color:var(--text);font-size:14px}
.views{display:flex;flex-wrap:wrap;gap:4px}
.views button{font-size:12px;padding:4px 7px}
.actions{display:flex;gap:6px;margin-top:auto}
.actions button{flex:1;font-size:13px}
.favbtn.on{background:var(--mint);color:#13202B;border-color:var(--mint)}
#lb{position:fixed;inset:0;background:rgba(5,8,12,.94);z-index:50;display:none;flex-direction:column}
#lb.open{display:flex}
#lb .bar{display:flex;flex-wrap:wrap;gap:6px;padding:10px;align-items:center}
#lb .bar .ttl{font-weight:650;margin-right:10px}
#lb .bar button.on{background:var(--mint);color:#13202B}
#lb .stage{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;padding:8px}
#lb .stage img{image-rendering:pixelated;max-width:100%;max-height:100%}
#lb .stage.zoom img{max-width:none;max-height:none;width:auto;height:auto;transform-origin:center}
#lb .info{padding:8px 14px 14px;color:var(--muted);font-size:13px;max-height:30vh;overflow:auto}
#lb table{border-collapse:collapse;font-size:12px}
#lb td{padding:2px 10px 2px 0}
#tray{position:fixed;bottom:0;left:0;right:0;background:var(--panel);border-top:1px solid var(--line);padding:8px 14px;display:none;gap:8px;align-items:center;z-index:30;flex-wrap:wrap}
#tray.show{display:flex}
#cmp{position:fixed;inset:0;background:rgba(5,8,12,.96);z-index:60;display:none;flex-direction:column}
#cmp.open{display:flex}
#cmp .two{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px;overflow:auto}
#cmp .two figure{margin:0}
#cmp .two img{width:100%;image-rendering:pixelated}
#cmp figcaption{font-size:13px;color:var(--muted);padding:4px 0}
@media (max-width:720px){#cmp .two{grid-template-columns:1fr} header h1{width:100%}}
.legend{font-size:12px;color:var(--muted)}
.empty{color:var(--muted);padding:30px;text-align:center}
</style>
</head>
<body>
<header>
  <h1>Mugi Aprende Japonés · escenarios</h1>
  <select id="fRegion" aria-label="Región"><option value="">Todas las regiones</option></select>
  <select id="fLoc" aria-label="Lugar"><option value="">Todos los lugares</option></select>
  <select id="fStyle" aria-label="Estilo"><option value="">Todos los estilos</option></select>
  <label class="legend"><input type="checkbox" id="fRec"> solo recomendadas</label>
  <span class="sp"></span>
  <span class="legend" id="favCount"></span>
  <button id="exportBtn" class="primary">Exportar favoritas (JSON)</button>
</header>
<main>
  <p class="intro">Cinco propuestas por lugar: A autenticidad, B cinematográfica, C aventura mágica, D exploración RPG y E premium. Tocá una imagen para ampliarla y ver a Mugi a escala, el mapa de juego, la vista de combate, las capas y los estados sin tinta y restaurado. Marcá tu favorita de cada lugar: se guarda en este navegador y se exporta en JSON. Puntajes sobre 100 (meta 85), sin inflar.</p>
  <div id="list"></div>
</main>
<div id="lb" role="dialog" aria-modal="true">
  <div class="bar">
    <span class="ttl" id="lbTitle"></span>
    <span id="lbViews"></span>
    <button id="lbZoom">Zoom 1:1</button>
    <span class="sp" style="flex:1"></span>
    <button id="lbPrev">◀</button><button id="lbNext">▶</button>
    <button id="lbClose">Cerrar</button>
  </div>
  <div class="stage" id="lbStage"><img id="lbImg" alt=""></div>
  <div class="info" id="lbInfo"></div>
</div>
<div id="exp" style="position:fixed;inset:0;background:rgba(5,8,12,.92);z-index:70;display:none;align-items:center;justify-content:center;padding:16px"><div style="background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px;max-width:720px;width:100%"><b>Tus favoritas en JSON</b><p class="legend">Copialas y pegalas en el chat, o guardalas como archivo .json.</p><textarea id="expTxt" style="width:100%;height:260px;font:13px/1.4 ui-monospace,monospace;background:#101823;color:var(--text);border:1px solid var(--line);border-radius:8px;padding:8px"></textarea><div style="display:flex;gap:8px;margin-top:8px"><button id="expCopy" class="primary">Copiar</button><button id="expDl">Descargar archivo</button><span class="legend" id="expMsg"></span><span style="flex:1"></span><button id="expClose">Cerrar</button></div></div></div>
<div id="tray"><span id="trayTxt"></span><button id="cmpOpen" class="primary">Comparar lado a lado</button><button id="cmpClear">Vaciar</button></div>
<div id="cmp"><div class="bar" style="display:flex;gap:6px;padding:10px;flex-wrap:wrap;align-items:center"><b>Comparación</b><span id="cmpViews"></span><span style="flex:1"></span><button id="cmpClose">Cerrar</button></div><div class="two" id="cmpTwo"></div></div>
<script src="data.js"></script>
<script>
(function(){
const G = window.GALLERY, KEY = "mugi.fondos.favoritos.v1";
const ARTM = !!G.artifact; window.IMG = window.IMG || {}; const loaded = {}, loading = {};
const S = p => ARTM ? (window.IMG[p] || "") : p;
let cmpView = null, lbState = null;
window.IMG_DONE = id => { loaded[id] = true; document.querySelectorAll('img[data-k]').forEach(im => { const v = window.IMG[im.dataset.k]; if (v && im.getAttribute("src") !== v) im.src = v; }); if (lbState && document.querySelector("#lb").classList.contains("open")) openLB(lbState.id, lbState.p, lbState.view); if (cmpView && document.querySelector("#cmp").classList.contains("open")) showCmp(cmpView); };
function ensureLoc(id){ if (!ARTM || loaded[id] || loading[id]) return; loading[id] = true; const s = document.createElement("script"); s.src = "bg-" + id + ".js"; document.body.appendChild(s); }
const io = ("IntersectionObserver" in window) ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) ensureLoc(e.target.id); }), {rootMargin: "600px"}) : null;
const VIEWS = [["main","Escenario"],["mugi","Con Mugi"],["combat","Combate"],["map","Mapa de juego"],["layers","Capas"],["lost","Sin tinta"],["rest","Restaurada"]];
let favs = {}; try { favs = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch(e) { favs = {}; }
let compare = [];
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const regions = [...new Set(G.locations.map(l => l.region))];
regions.forEach(r => $("#fRegion").insertAdjacentHTML("beforeend", `<option>${esc(r)}</option>`));
G.locations.forEach(l => $("#fLoc").insertAdjacentHTML("beforeend", `<option value="${esc(l.id)}">${l.chapter}. ${esc(l.name)}</option>`));
Object.entries(G.styles).forEach(([k,v]) => $("#fStyle").insertAdjacentHTML("beforeend", `<option value="${k}">${k} · ${esc(v)}</option>`));
function saveFavs(){ try { localStorage.setItem(KEY, JSON.stringify(favs)); } catch(e) {} $("#favCount").textContent = Object.keys(favs).length + " de " + G.locations.length + " lugares con favorita"; }
function render(){
  const fr = $("#fRegion").value, fl = $("#fLoc").value, fs = $("#fStyle").value, rec = $("#fRec").checked;
  let html = "", cur = null;
  G.locations.forEach(l => {
    if (fr && l.region !== fr) return; if (fl && l.id !== fl) return;
    const props = l.proposals.filter(p => (!fs || p.p === fs) && (!rec || p.p === l.recommended));
    if (!props.length) return;
    if (l.region !== cur) { cur = l.region; html += `<h2 class="region">${esc(cur)}</h2>`; }
    const refs = (l.references||[]).map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a></li>`).join("");
    const res = (l.research||[]).map(r => `<li>${esc(r)}</li>`).join("");
    const voc = (l.vocab||[]).map(v => `<span class="chip"><b>${esc(v[0])}</b> ${esc(v[1])} · ${esc(v[2])}</span>`).join("");
    html += `<section class="loc" id="${esc(l.id)}"><div class="lochead"><h3>${esc(l.name)}</h3><span class="ja">${esc(l.name_ja||"")}</span><span class="ch">Capítulo ${l.chapter}${l.real_place===false?" · lugar ficticio":""}</span><span class="fav">${favs[l.id]?"Favorita: "+esc(favs[l.id].proposal):""}</span></div>
      <div class="summary">${esc(l.summary||"")}</div><div class="chips">${voc}</div>
      <details><summary>Investigación y referencias del lugar real</summary><ul>${res}</ul><ul>${refs}</ul></details>
      <div class="grid">` + props.map(p => card(l,p)).join("") + `</div></section>`;
  });
  $("#list").innerHTML = html || `<div class="empty">Nada coincide con el filtro.</div>`;
  document.querySelectorAll("section.loc").forEach(sec => { if (io) io.observe(sec); else ensureLoc(sec.id); });
}
function card(l,p){
  const q = p.q || {}, isRec = p.p === l.recommended, isFav = favs[l.id] && favs[l.id].proposal === p.p;
  const pal = (p.palette||[]).slice(0,12).map(c => `<span style="background:${esc(c)}" title="${esc(c)}"></span>`).join("");
  const views = VIEWS.slice(1).map(([k,n]) => `<button data-open="${esc(l.id)}|${p.p}|${k}">${n}</button>`).join("");
  return `<article class="card ${isRec?"rec":""} ${isFav?"isfav":""}">
    <div class="thumb" data-open="${esc(l.id)}|${p.p}|main"><img loading="lazy" data-k="${esc(p.img.main)}" src="${esc(S(p.img.main))}" alt="Propuesta ${p.p}: ${esc(p.title)}"><span class="badge">${p.p} · ${esc(G.styles[p.p])}</span>${isRec?'<span class="badge recb">Recomendada</span>':""}</div>
    <div class="body"><div class="t">${esc(p.title)}</div><div class="st">${esc(p.time||"")} · ${esc(p.weather||"")}</div>
      <div class="d">${esc(p.desc)}</div><div class="pal">${pal}</div>
      <div class="score">Puntaje <b>${q.total!=null?q.total:"–"}</b>/100 · ${esc(q.notes||"")}</div>
      <div class="views">${views}</div>
      <div class="actions"><button class="favbtn ${isFav?"on":""}" data-fav="${esc(l.id)}|${p.p}">${isFav?"★ Favorita":"☆ Elegir favorita"}</button><button data-cmp="${esc(l.id)}|${p.p}">Comparar</button></div>
    </div></article>`;
}
function find(id,p){ const l = G.locations.find(x => x.id === id); return [l, l && l.proposals.find(x => x.p === p)]; }
function openLB(id,p,view){
  const [l,pr] = find(id,p); if(!pr) return; lbState = {id,p,view};
  $("#lbTitle").textContent = `${l.chapter}. ${l.name} · ${p} ${G.styles[p]} · ${pr.title}`;
  $("#lbViews").innerHTML = VIEWS.map(([k,n]) => `<button class="${k===view?"on":""}" data-lbv="${k}">${n}</button>`).join(" ");
  ensureLoc(id); $("#lbImg").src = S(pr.img[view]); $("#lbImg").alt = `${l.name}, ${p}, ${view}`;
  const q = pr.q && pr.q.scores ? Object.entries(pr.q.scores).map(([k,v]) => `<tr><td>${esc(k.replace(/_/g," "))}</td><td>${v}</td></tr>`).join("") : "";
  const lf = pr.layer_files.map(f => `<a href="${esc(f)}" target="_blank">${esc(f.split("/").pop())}</a>`).join(" · ");
  $("#lbInfo").innerHTML = `<p>${esc(pr.desc)}</p><table>${q}<tr><td><b>total</b></td><td><b>${pr.q?pr.q.total:"–"}</b></td></tr></table>
    <p>Capas: ${lf || "–"}${pr.anims.length? "<br>Animaciones: "+pr.anims.map(esc).join(", "):""}<br>Tamaño: ${pr.size?pr.size.join("×"):""} · ${ARTM ? "original 1× en el repositorio" : `<a href="${esc(pr.img.orig)}" target="_blank">original 1×</a>`}</p>`;
  $("#lb").classList.add("open"); $("#lbStage").classList.remove("zoom");
}
function step(d){ if(!lbState) return; const flat = []; G.locations.forEach(l => l.proposals.forEach(p => flat.push([l.id,p.p])));
  let i = flat.findIndex(x => x[0]===lbState.id && x[1]===lbState.p); i = (i + d + flat.length) % flat.length; openLB(flat[i][0], flat[i][1], lbState.view); }
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open]"); if (o) { const [id,p,v] = o.dataset.open.split("|"); openLB(id,p,v); return; }
  const v = e.target.closest("[data-lbv]"); if (v && lbState) { openLB(lbState.id, lbState.p, v.dataset.lbv); return; }
  const f = e.target.closest("[data-fav]"); if (f) { const [id,p] = f.dataset.fav.split("|"); if (favs[id] && favs[id].proposal===p) delete favs[id]; else { const [l,pr] = find(id,p); favs[id] = {proposal:p, title:pr.title, style:G.styles[p], location:l.name, chapter:l.chapter, chosen_at:new Date().toISOString()}; } saveFavs(); render(); return; }
  const c = e.target.closest("[data-cmp]"); if (c) { const k = c.dataset.cmp; if (!compare.includes(k)) compare.push(k); if (compare.length > 2) compare.shift(); tray(); return; }
  const cv = e.target.closest("[data-cmpv]"); if (cv) { showCmp(cv.dataset.cmpv); return; }
});
function tray(){ $("#tray").classList.toggle("show", compare.length>0); $("#trayTxt").textContent = "Para comparar: " + compare.map(k => { const [id,p]=k.split("|"); const [l]=find(id,p); return l.name+" "+p; }).join(" y ") + (compare.length<2?" (elegí otra)":""); }
function showCmp(view){ cmpView = view; compare.forEach(k => ensureLoc(k.split("|")[0]));
  $("#cmpViews").innerHTML = VIEWS.map(([k,n]) => `<button class="${k===view?"on":""}" data-cmpv="${k}">${n}</button>`).join(" ");
  $("#cmpTwo").innerHTML = compare.map(k => { const [id,p]=k.split("|"); const [l,pr]=find(id,p); return `<figure><img src="${esc(S(pr.img[view]))}" alt=""><figcaption>${esc(l.name)} · ${p} ${esc(G.styles[p])} · ${esc(pr.title)} · ${pr.q?pr.q.total:"–"}/100</figcaption></figure>`; }).join("");
  $("#cmp").classList.add("open");
}
$("#cmpOpen").onclick = () => { if (compare.length) showCmp("main"); };
$("#cmpClear").onclick = () => { compare = []; tray(); };
$("#cmpClose").onclick = () => $("#cmp").classList.remove("open");
$("#lbClose").onclick = () => $("#lb").classList.remove("open");
$("#lbPrev").onclick = () => step(-1); $("#lbNext").onclick = () => step(1);
$("#lbZoom").onclick = () => $("#lbStage").classList.toggle("zoom");
document.addEventListener("keydown", e => { if (!$("#lb").classList.contains("open")) return; if (e.key==="Escape") $("#lb").classList.remove("open"); if (e.key==="ArrowRight") step(1); if (e.key==="ArrowLeft") step(-1); });
["#fRegion","#fLoc","#fStyle","#fRec"].forEach(s => $(s).addEventListener("change", render));
$("#exportBtn").onclick = () => {
  const out = {app:"Mugi Aprende Japonés", kind:"favoritos de escenarios", exported_at:new Date().toISOString(), total_locations:G.locations.length, favorites:favs};
  $("#expTxt").value = JSON.stringify(out, null, 2); $("#expMsg").textContent = ""; $("#exp").style.display = "flex";
};
$("#expClose").onclick = () => { $("#exp").style.display = "none"; };
$("#expCopy").onclick = async () => { try { await navigator.clipboard.writeText($("#expTxt").value); $("#expMsg").textContent = "Copiado."; } catch(e) { $("#expTxt").select(); $("#expMsg").textContent = "Seleccioná el texto y copialo."; } };
$("#expDl").onclick = () => { try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([$("#expTxt").value], {type:"application/json"})); a.download = "mugi-favoritos-escenarios.json"; document.body.appendChild(a); a.click(); a.remove(); $("#expMsg").textContent = "Si no se descargó, usá Copiar."; } catch(e) { $("#expMsg").textContent = "Este visor no permite descargas: usá Copiar."; } };
if (ARTM) $("#expDl").style.display = "none";
saveFavs(); render();
})();
</script>
</body>
</html>
"""
with open(os.path.join(gdir, "index.html"), "w") as fh:
    fh.write(HTML)
print("galería:", os.path.join(gdir, "index.html"), len(locs), "lugares")
