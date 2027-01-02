"""Convierte STORYBOARD-OSAKA.md (formato de escena de los storyboards) en JSON para el juego.
uso: python3 storyboard-a-json.py STORYBOARD.md JEFES.md salida.json
Cada escena: id, lugar, titulo, plano, accion, emocion, japones, jugador, eleccion (si la hay), estado (propuesta)."""
import sys, re, json
sb = open(sys.argv[1], encoding='utf8').read()
jefes = open(sys.argv[2], encoding='utf8').read()
lugares = {}
for cod, nombre in re.findall(r'^## (O\d+) · (.*)$', sb, re.M):
    lugares[cod] = nombre
tabla = {n: dict(zip(['lugar', 'jefe', 'kana', 'objeto', 'fila', 'color', 'combate'], [l, j, k, o, f, c, i]))
         for n, l, j, k, o, f, c, i in re.findall(r'^\| (\d+) \| (.+?) \| \*\*(.+?)\*\* (\S+) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$', jefes, re.M)}
escenas = []
for esc, tit, resto in re.findall(r'^\*\*(O\d+-\d+) · (.+?)\*\* — (.*)$', sb, re.M):
    resto = re.sub(r'\*\*(.+?)\*\*', r'\1', resto)
    plano, _, texto = resto.partition('. ')
    emo = re.search(r'\*(.+?)\*', texto); jp = re.search(r'🗾 (.*?)(?= 🎮|$)', texto); jg = re.search(r'🎮 (.*)$', texto)
    accion = re.split(r' \*| 🗾| 🎮', texto)[0].strip()
    e = {'id': esc, 'lugar': esc.split('-')[0], 'lugar_nombre': lugares.get(esc.split('-')[0], ''), 'titulo': tit, 'plano': plano,
         'accion': accion, 'emocion': emo.group(1) if emo else None, 'japones': jp.group(1).strip() if jp else None,
         'jugador': jg.group(1).strip() if jg else None, 'estado': 'propuesta'}
    m = re.search(r'Elección: (.+?) o (.+?)\.', accion)
    if m: e['eleccion'] = [m.group(1).strip(), m.group(2).strip()]
    escenas.append(e)
salida = {'capitulo': 'Osaka', 'version': 'propuesta v1, 2 ene 2027', 'jefes': list(tabla.values()), 'escenas': escenas}
json.dump(salida, open(sys.argv[3], 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(escenas), 'escenas,', len(tabla), 'jefes,', sum('eleccion' in e for e in escenas), 'elecciones')
