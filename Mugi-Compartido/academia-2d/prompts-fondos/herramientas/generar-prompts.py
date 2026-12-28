"""Genera lugares/*.md y TODOS-LOS-PROMPTS.md desde lugares.json. Uso: python3 generar-prompts.py"""
import json, pathlib

BASE = pathlib.Path(__file__).resolve().parent.parent
LUGARES = json.loads((BASE / "herramientas" / "lugares.json").read_text(encoding="utf-8"))

def no_dibujar(l):
    texto = l["evitar"] + "."
    if not l["aparte"].startswith("nada"):
        aparte = l["aparte"]
        if " y " in aparte:  # «A, B y C» -> «A, B ni C» después de una negación
            cabeza, cola = aparte.rsplit(" y ", 1)
            aparte = f"{cabeza} ni {cola}"
        texto += f" Tampoco dibujes {aparte}: el juego los agrega aparte."
    return texto

def pedidos(l):
    p1 = (f"LUGAR: {l['nombre']}. Fondo en el estilo fijo de arriba, panorámica 21:9.\n"
          f"Lejos: {l['lejano']}.\n"
          f"Plano medio: {l['medio']}.\n"
          f"Suelo donde se camina: {l['suelo']}, recto y plano, en la franja de 76 % a 85 % de la altura.\n"
          f"Primer plano: {l['frente']}, sin tapar la zona de combate del centro.\n"
          f"Luz: anochecer en hora azul, {l['luz']}. Colores propios del lugar: {l['colores']}.\n"
          f"Quedan despejados el cielo de arriba al centro y el suelo del centro.\n"
          f"No dibujes {no_dibujar(l)}")
    p2 = ("Con esa misma imagen: dejá solo el cielo y todo lo lejano. Borrá el plano medio, el suelo y el primer "
          "plano, y completá detrás el cielo y el paisaje como si siguieran. Mismo tamaño, misma luz, mismo "
          "horizonte, imagen opaca. Los bordes izquierdo y derecho se continúan.")
    p3 = ("Con la escena completa: dejá solo el plano medio y el suelo, iguales y en el mismo lugar. Reemplazá el "
          "cielo, lo lejano y el primer plano por magenta puro #FF00FF plano, sin degradados, sombras ni brillos "
          "sobre el magenta. Bordes nítidos.")
    p4 = (f"Con la escena completa: dejá solo el primer plano ({l['frente']}), igual y en el mismo lugar. Todo lo "
          "demás en magenta puro #FF00FF plano. Bordes nítidos.")
    return p1, p2, p3, p4

def bloque(l, nivel="#"):
    n = l["id"][:3]
    p1, p2, p3, p4 = pedidos(l)
    return f"""{nivel} {n} · {l['nombre']} ({l['ja']})

Región: {l['region']}. Chat nuevo: en el primer mensaje pegá el bloque de `00-estilo-fijo.md` y, debajo, el pedido 1. Los pedidos 2 a 4 van después, uno por mensaje, en el mismo chat.
Guardá las imágenes como `{n}-escena`, `{n}-lejano`, `{n}-medio` y `{n}-frente`.

{nivel}# Pedido 1 · Escena completa
```
{p1}
```

{nivel}# Pedido 2 · Capa lejana (cielo, paisaje y arquitectura lejana)
```
{p2}
```

{nivel}# Pedido 3 · Capa media y suelo, sobre magenta
```
{p3}
```

{nivel}# Pedido 4 (opcional) · Primer plano, sobre magenta
```
{p4}
```
"""

(BASE / "lugares").mkdir(exist_ok=True)
todo = ["# Todos los prompts de fondos (26 lugares)\n",
        "Generado desde `herramientas/lugares.json` con `herramientas/generar-prompts.py`. "
        "Para cambiar un lugar, editá el JSON y volvé a correr el script.\n"]
region = None
for l in LUGARES:
    (BASE / "lugares" / f"{l['id']}.md").write_text(bloque(l), encoding="utf-8")
    if l["region"] != region:
        region = l["region"]
        todo.append(f"\n## {region}\n")
    todo.append(bloque(l, "###"))
(BASE / "TODOS-LOS-PROMPTS.md").write_text("\n".join(todo), encoding="utf-8")
print(len(LUGARES), "lugares")
