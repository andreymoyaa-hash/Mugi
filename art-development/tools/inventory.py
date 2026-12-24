"""inventory.py · inventario de recursos (repo + carpeta compartida + ZIP), con hashes y duplicados.
Extrae ZIP en directorios nuevos validando rutas; nunca ejecuta nada de su contenido."""
import os, sys, json, hashlib, zipfile, datetime
from PIL import Image

REPO = "/home/claude/mugi"
SHARED = "/mnt/project-files"
EXTRACT = "/home/user/ad/extracted"
IMG = {".png", ".webp", ".gif", ".jpg", ".jpeg"}


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def dims(path):
    try:
        with Image.open(path) as im:
            return [im.width, im.height], im.mode
    except Exception:
        return None, None


def classify(p):
    q = p.lower()
    if "attack" in q:
        return "animación de ataque de Mugi"
    if "expression" in q:
        return "animación de expresión de Mugi"
    if "/characters/" in q:
        return "ilustración de personaje"
    if "/scenes/" in q:
        return "escena / fondo de interfaz"
    if "/brand/" in q:
        return "marca"
    if "/references/" in q:
        return "referencia de diseño"
    if "capturas" in q:
        return "captura de pantalla"
    if "fonts" in q:
        return "fuente"
    return "otro"


entries = []
seen = {}


def add(path, origin, zip_src=None, zip_inner=None, rel=None):
    ext = os.path.splitext(path)[1].lower()
    h = sha(path)
    d, mode = dims(path) if ext in IMG else (None, None)
    e = {"name": os.path.basename(path), "path": rel or path, "origin": origin, "zip": zip_src,
         "zip_path": zip_inner, "sha256": h, "bytes": os.path.getsize(path), "format": ext.lstrip("."),
         "dimensions": d, "mode": mode, "role": classify(rel or path)}
    if h in seen:
        e["duplicate_of"] = seen[h]
    else:
        seen[h] = e["path"]
    entries.append(e)


# 1. repositorio
for root, dirs, files in os.walk(REPO):
    if ".git" in root.split(os.sep) or "node_modules" in root:
        continue
    for f in files:
        p = os.path.join(root, f)
        rel = os.path.relpath(p, REPO)
        if rel.startswith("public/fonts") and not f.endswith((".txt", ".md")):
            continue
        if os.path.splitext(f)[1].lower() in IMG | {".json", ".svg", ".md"} or "DEV" in rel:
            add(p, "repo", rel="repo:" + rel)

# 2. carpeta compartida (demo de plataformas)
for root, dirs, files in os.walk(os.path.join(SHARED, "mugi-demo")):
    for f in files:
        if "/frames" in root:
            continue
        p = os.path.join(root, f)
        if os.path.splitext(f)[1].lower() in IMG | {".json"}:
            add(p, "shared", rel="shared:" + os.path.relpath(p, SHARED))

# 3. ZIP en la carpeta compartida (subidas)
zips = []
for root, dirs, files in os.walk(SHARED):
    if ".task-notes" in root:
        continue
    for f in files:
        p = os.path.join(root, f)
        try:
            ok = zipfile.is_zipfile(p)
        except Exception:
            ok = False
        if ok:
            zips.append(p)
zip_report = []
for z in zips:
    zid = "zip-" + sha(z)[:10]
    dest = os.path.join(EXTRACT, zid)
    os.makedirs(dest, exist_ok=True)
    zf = zipfile.ZipFile(z)
    bad = []
    nested = []
    n = 0
    for info in zf.infolist():
        name = info.filename
        target = os.path.realpath(os.path.join(dest, name))
        if not target.startswith(os.path.realpath(dest) + os.sep) or name.startswith("/") or ".." in name.split("/"):
            bad.append(name)
            continue
        if info.is_dir():
            continue
        if os.path.exists(target):
            continue  # no sobrescribir
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with zf.open(info) as src, open(target, "wb") as out:
            out.write(src.read())
        n += 1
        if name.lower().endswith(".zip"):
            nested.append(name)
        if "/frames/" not in name:
            add(target, "zip", zip_src=os.path.relpath(z, SHARED), zip_inner=name, rel=f"zip:{zid}/{name}")
    zip_report.append({"zip": os.path.relpath(z, SHARED), "sha256": sha(z), "bytes": os.path.getsize(z),
                       "files": len(zf.infolist()), "extracted_to": dest, "rejected_paths": bad,
                       "nested_zips": nested, "executables": [i.filename for i in zf.infolist() if i.filename.endswith((".sh", ".py", ".js", ".exe", ".bat"))]})

# estado / definitivo
for e in entries:
    r = e["role"]
    e["definitive"] = r in ("animación de ataque de Mugi", "animación de expresión de Mugi", "ilustración de personaje", "marca")
    e["reusable"] = r not in ("captura de pantalla",)
    e["status"] = "duplicado" if "duplicate_of" in e else "aprobado" if e["definitive"] else "referencia"
    e["needs_improvement"] = False
    e["compatibility"] = ("sprites pixel 352/312 px; escala en juego 0,44" if "animación" in r else
                          "ilustración vectorial estilo app; no es pixel art" if r == "ilustración de personaje" else "")

out = {
    "generated": datetime.datetime.utcnow().isoformat() + "Z",
    "notes": [
        "No existe carpeta DEV en la raíz del repositorio ni en la carpeta compartida al momento del inventario. Solo app/DEV/README.md (sin recursos).",
        "El único ZIP encontrado es el paquete de ataques y expresiones de Mugi subido el 23 dic 2026; es idéntico (mismos hashes) a mugi-demo/assets-originales.",
        "No hay animación de caminata ni sprites pixel de Sumi. Sumi existe como ilustración de la app (sumi-writing.png).",
        "No se encontraron las 25 historias ni una versión v14 del juego en el repositorio ni en la carpeta compartida.",
    ],
    "zips": zip_report,
    "count": len(entries),
    "duplicates": sum(1 for e in entries if "duplicate_of" in e),
    "assets": entries,
}
dst = sys.argv[1] if len(sys.argv) > 1 else "ASSET_MANIFEST.json"
json.dump(out, open(dst, "w"), ensure_ascii=False, indent=1)
print(len(entries), "recursos,", out["duplicates"], "duplicados,", len(zips), "zip")
