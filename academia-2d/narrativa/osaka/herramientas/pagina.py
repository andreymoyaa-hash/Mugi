"""Arma la página del storyboard de Osaka a partir de STORYBOARD-OSAKA.md y JEFES-OSAKA.md.
uso: python3 pagina.py <STORYBOARD.md> <JEFES.md> <salida/index.html>"""
import sys, re, html
sb = open(sys.argv[1], encoding='utf8').read()
jefes = open(sys.argv[2], encoding='utf8').read()
E = html.escape

secciones = re.split(r'^## ', sb, flags=re.M)
cabecera = secciones[0]
bloques = []
nav = []
for sec in secciones[1:]:
    titulo, _, cuerpo = sec.partition('\n')
    m = re.match(r'(O\d+) · (.*)', titulo)
    if not m:
        if titulo.startswith('Para decidir'):
            items = re.findall(r'^\d+\. (.*)$', cuerpo, re.M)
            bloques.append('<section id="decidir" class="decidir"><h2>Para decidir antes del arte</h2><ol>' + ''.join(f'<li>{E(i)}</li>' for i in items) + '</ol></section>')
        continue
    cod, nombre = m.groups()
    nav.append(f'<a href="#{cod.lower()}">{E(cod)} · {E(nombre.split(" · ")[0])}</a>')
    tarjetas = []
    for esc, tit, resto in re.findall(r'^\*\*(O\d+-\d+) · (.+?)\*\* — (.*)$', cuerpo, re.M):
        resto = re.sub(r'\*\*(.+?)\*\*', r'\1', resto)
        plano, _, texto = resto.partition('. ')
        emo = re.search(r'\*(.+?)\*', texto)
        jp = re.search(r'🗾 (.*?)(?= 🎮|$)', texto)
        jg = re.search(r'🎮 (.*)$', texto)
        que = re.split(r' \*| 🗾| 🎮', texto)[0]
        filas = [('Qué pasa', que)]
        if emo: filas.append(('Emoción', emo.group(1)))
        if jp: filas.append(('Japonés', jp.group(1)))
        if jg: filas.append(('Jugador', jg.group(1)))
        dl = ''.join(f'<dt>{E(k)}</dt><dd>{E(v)}</dd>' for k, v in filas)
        tarjetas.append(f'<article><img loading="lazy" src="panels/{esc}.webp" alt="Boceto de la escena {esc}: {E(tit)}" width="640" height="360">'
                        f'<h3><span>{esc}</span> {E(tit)}</h3><p class="plano">{E(plano)}</p><dl>{dl}</dl></article>')
    bloques.append(f'<section id="{cod.lower()}"><h2>{E(cod)} · {E(nombre)}</h2><div class="grid">{"".join(tarjetas)}</div></section>')

# tabla de jefes
fila_j = re.findall(r'^\| (\d+) \| (.+?) \| \*\*(.+?)\*\* (\S+) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$', jefes, re.M)
tabla = ''.join(f'<tr><td class="name">{n}. {E(lugar)}</td><td><b>{E(j)}</b> <span lang="ja">{E(k)}</span><br><small>{E(obj)}</small></td><td lang="ja">{E(fila)}</td><td>{E(color)}</td><td>{E(idea)}</td></tr>'
                for n, lugar, j, k, obj, fila, color, idea in fila_j)

pagina = f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mugi · Storyboards de Osaka</title>
<meta name="claude:search" content="Storyboard en bocetos del segundo capítulo de un juego educativo de japonés: diez lugares de Osaka con un jefe yokai por lugar. Cada escena tiene viñeta, plano, emoción, palabras en japonés y lo que hace el jugador. Estilo pixel art con un mapache y un tanuki.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f7efe1,#15101f);--ink:light-dark(#1b1430,#f4ecdf);--card:light-dark(#fffaf2,#221a33);--sub:light-dark(#5b4a6e,#c8b8dc);--acc:#f08a24;--lila:#a678e0;--menta:#3fb592}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "M PLUS Rounded 1c",system-ui,sans-serif;overflow-x:clip}}
header{{background:#1b1430;color:#fff;padding:28px 16px 0}}
.wrap{{max-width:1240px;margin:0 auto;padding:0 16px}}
h1{{font-size:clamp(32px,6vw,50px);line-height:1.05;margin:0 0 10px;font-weight:800}}
.lead{{max-width:68ch;color:#e6dcf2;margin:0 0 18px}}
.hero{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px}}
.hero img{{width:100%;height:auto;display:block;border-radius:8px;image-rendering:pixelated}}
nav.scroll{{display:flex;gap:8px;overflow-x:auto;padding:14px 0}}
nav.scroll a{{flex:none;color:#fff;text-decoration:none;border:2px solid #4a3a66;border-radius:999px;padding:6px 12px;font-size:14px}}
@media(min-width:900px){{nav.scroll{{position:sticky;top:0;background:#1b1430;z-index:2}}}}
html{{scroll-padding-top:72px}}
section{{padding:26px 0 6px}}
h2{{font-size:clamp(24px,4vw,34px);margin:0 0 14px;line-height:1.1}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:14px}}
article{{background:var(--card);border-radius:14px;overflow:hidden}}
article img{{width:100%;height:auto;display:block;image-rendering:pixelated}}
article h3{{font-size:18px;margin:10px 12px 2px;line-height:1.25}}
article h3 span{{color:var(--acc);font-size:14px;margin-right:4px}}
.plano{{margin:0 12px;color:var(--sub);font-size:14px}}
dl{{margin:8px 12px 14px;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:15px}}
dt{{color:var(--sub);font-size:13px;padding-top:2px}} dd{{margin:0}}
.jefes{{background:#1b1430;color:#fff;margin-top:20px;padding:26px 0}}
.jefes .scroll{{overflow-x:auto}}
table{{border-collapse:collapse;width:100%;font-size:15px}}
td,th{{text-align:left;padding:8px 10px;border-bottom:1px solid #3a2e52;vertical-align:top}}
th{{color:#c8b8dc;font-weight:500;font-size:13px}}
.decidir ol{{max-width:70ch}} .decidir li{{margin-bottom:8px}}
.nota{{color:var(--sub);font-size:14px;max-width:70ch}}
footer{{padding:30px 16px;color:var(--sub);font-size:14px}}
@media(max-width:600px){{table{{font-size:13px}}.scroll .name{{position:sticky;inset-inline-start:0;width:36vw;background:#1b1430}}.hero{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
</style></head><body>
<header><div class="wrap">
<h1>Osaka: diez lugares, diez jefes</h1>
<p class="lead">Capítulo 2 en 65 bocetos. Cada lugar devuelve una fila del silabario a los letreros de la ciudad y un color que robó un tsukumogami. Todo es propuesta para que la apruebes.</p>
<div class="hero"><img src="panels/O1-05.webp" alt="Zorigami, el reloj"><img src="panels/O2-05.webp" alt="Seto Taishō"><img src="panels/O9-05.webp" alt="Furu-utsubo"><img src="panels/O10-07.webp" alt="Osaka con color"></div>
<nav class="scroll">{''.join(nav)}<a href="#jefes">Jefes</a><a href="#decidir">Para decidir</a></nav>
</div></header>
<main class="wrap">
<p class="nota">Bocetos hechos con código: fondos de art-development donde existen (estación, Dōtonbori, Shinsekai, Kaiyūkan, castillo) y formas simples en el resto; personajes de 12_Pruebas y del repo; jefes como siluetas. No son arte final.</p>
{''.join(bloques[:-1])}
</main>
<section id="jefes" class="jefes"><div class="wrap"><h2>Los diez jefes</h2>
<div class="scroll"><table><thead><tr><th>Lugar</th><th>Jefe</th><th>Fila</th><th>Color</th><th>Combate</th></tr></thead><tbody>{tabla}</tbody></table></div>
<p style="color:#c8b8dc;font-size:14px">Nombres y objetos de la tradición (lista de tsukumogami de Wikipedia). Color, lugar y mecánica son propuesta.</p></div></section>
<main class="wrap">{bloques[-1]}</main>
<footer class="wrap">Textos completos en el repo: academia-2d/narrativa/osaka/ (rama claude/osaka-animacion-nocturna).</footer>
</body></html>'''
open(sys.argv[3], 'w', encoding='utf8').write(pagina)
print('escenas', pagina.count('<article>'), 'jefes', len(fila_j))
