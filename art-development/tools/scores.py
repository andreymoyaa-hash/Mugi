"""scores.py · puntuaciones honestas tras inspección visual. Criterios: arte 25, fidelidad 20,
coherencia con Mugi 15, funcionalidad 15, luz y composición 10, originalidad 10, técnica 5."""
import json, os, sys
OUT = os.environ.get("ART_OUT", "/home/user/ad/out/backgrounds")
KEYS = ["calidad_artistica", "fidelidad", "coherencia_mugi", "funcionalidad", "iluminacion_composicion", "originalidad", "optimizacion"]
MAXS = [25, 20, 15, 15, 10, 10, 5]
S = json.load(open("/home/user/ad/tools/scores.json"))
for loc, props in S.items():
    base = os.path.join(OUT, loc)
    if not os.path.isdir(base):
        continue
    rep = {"location": loc, "target": 85, "proposals": {}, "method": "inspección visual de la hoja de contacto a 2x y del mapa funcional; puntaje sin inflar"}
    best = None
    for p, v in props.items():
        sc = dict(zip(KEYS, v["s"]))
        tot = sum(v["s"])
        rep["proposals"][p] = {"scores": sc, "total": tot, "notes": v.get("n", ""), "status": "terminada (por debajo de 85)" if tot < 85 else "terminada"}
        if best is None or tot > rep["proposals"][best]["total"]:
            best = p
        mp = os.path.join(base, f"proposal-{p}", "metadata.json")
        if os.path.exists(mp):
            m = json.load(open(mp))
            m["quality"] = rep["proposals"][p]
            json.dump(m, open(mp, "w"), ensure_ascii=False, indent=1)
    rep["recommended"] = best
    json.dump(rep, open(os.path.join(base, "quality-report.json"), "w"), ensure_ascii=False, indent=1)
    print(loc, best, rep["proposals"][best]["total"])
