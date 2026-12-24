"""Lista maestra de localizaciones (mapa de Andy, 24 dic 2026) y generador de TASK_QUEUE, PROGRESS y LOCATION_MANIFEST."""
import json, os, datetime, glob

OUT = os.environ.get("ART_OUT", "/home/user/ad/out/backgrounds")

LOCS = [
    ("location-000-estacion-asagao", 0, "Prólogo (demo)", "Estación Asagao (ficticia)", "あさがお駅", "loc_asagao"),
    ("location-001-estacion-de-osaka", 1, "Osaka", "Estación de Osaka", "大阪駅", "reg_osaka"),
    ("location-002-dotonbori", 2, "Osaka", "Dōtonbori", "道頓堀", "reg_osaka"),
    ("location-003-castillo-de-osaka", 3, "Osaka", "Castillo de Osaka", "大阪城", "reg_osaka2"),
    ("location-004-shinsekai", 4, "Osaka", "Shinsekai y Tsūtenkaku", "新世界・通天閣", "reg_osaka2"),
    ("location-005-acuario-kaiyukan", 5, "Osaka", "Acuario Kaiyukan", "海遊館", "reg_osaka2"),
    ("location-006-fushimi-inari", 6, "Kioto", "Fushimi Inari", "伏見稲荷大社", "reg_kyoto"),
    ("location-007-arashiyama", 7, "Kioto", "Arashiyama", "嵐山", "reg_kyoto"),
    ("location-008-kinkaku-ji", 8, "Kioto", "Kinkaku-ji", "金閣寺", "reg_kyoto"),
    ("location-009-gion", 9, "Kioto", "Gion", "祇園", "reg_kyoto2"),
    ("location-010-kiyomizu-dera", 10, "Kioto", "Kiyomizu-dera", "清水寺", "reg_kyoto2"),
    ("location-011-parque-de-nara", 11, "Nara", "Parque de Nara", "奈良公園", "reg_nara"),
    ("location-012-todai-ji", 12, "Nara", "Tōdai-ji", "東大寺", "reg_nara"),
    ("location-013-kasuga-taisha", 13, "Nara", "Kasuga Taisha", "春日大社", "reg_nara"),
    ("location-014-naramachi", 14, "Nara", "Naramachi", "ならまち", "reg_nara2"),
    ("location-015-monte-wakakusa", 15, "Nara", "Monte Wakakusa", "若草山", "reg_nara2"),
    ("location-016-lago-kawaguchiko", 16, "Monte Fuji y Hakone", "Lago Kawaguchiko", "河口湖", "reg_fuji"),
    ("location-017-pagoda-chureito", 17, "Monte Fuji y Hakone", "Pagoda Chūreitō", "忠霊塔", "reg_fuji"),
    ("location-018-oshino-hakkai", 18, "Monte Fuji y Hakone", "Oshino Hakkai", "忍野八海", "reg_fuji"),
    ("location-019-lago-ashi", 19, "Monte Fuji y Hakone", "Lago Ashi", "芦ノ湖", "reg_fuji2"),
    ("location-020-owakudani", 20, "Monte Fuji y Hakone", "Ōwakudani", "大涌谷", "reg_fuji2"),
    ("location-021-asakusa-senso-ji", 21, "Tokio", "Asakusa y Sensō-ji", "浅草・浅草寺", "reg_tokyo"),
    ("location-022-akihabara", 22, "Tokio", "Akihabara", "秋葉原", "reg_tokyo"),
    ("location-023-shibuya", 23, "Tokio", "Shibuya", "渋谷", "reg_tokyo"),
    ("location-024-parque-de-ueno", 24, "Tokio", "Parque de Ueno", "上野公園", "reg_tokyo2"),
    ("location-025-estacion-de-tokio", 25, "Tokio", "Estación de Tokio", "東京駅", "reg_tokyo2"),
]
TRANSITIONS = ["Shinkansen Shin-Osaka → Kioto (interior y ventana)", "Tren Kintetsu Kioto → Nara", "Autobús/tren a Kawaguchiko",
               "Teleférico de Hakone sobre Ōwakudani", "Romancecar / Shinkansen Odawara → Tokio", "Estación rural (andén de una vía)"]


def status(lid):
    base = os.path.join(OUT, lid)
    props = sorted(glob.glob(os.path.join(base, "proposal-*", "metadata.json")))
    rep = os.path.join(base, "quality-report.json")
    q = json.load(open(rep)) if os.path.exists(rep) else None
    return len(props), q


def write_all(dst):
    os.makedirs(dst, exist_ok=True)
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    queue, man = [], []
    done_locs = 0
    total_props = 0
    for lid, ch, reg, name, ja, mod in LOCS:
        n, q = status(lid)
        total_props += n
        st = "completada" if n >= 5 and q else ("en progreso" if n else "pendiente")
        if st == "completada":
            done_locs += 1
        queue.append({"id": lid, "chapter": ch, "region": reg, "name": name, "status": st, "proposals": n,
                      "module": f"art-development/tools/{mod}.py", "recommended": q["recommended"] if q else None})
        lj = os.path.join(OUT, lid, "location.json")
        entry = json.load(open(lj)) if os.path.exists(lj) else {"id": lid, "chapter": ch, "region": reg, "name": name, "name_ja": ja}
        entry["status"] = st
        man.append(entry)
    for t in TRANSITIONS:
        queue.append({"id": "transition", "name": t, "status": "pendiente (opcional)", "proposals": 0})
    json.dump({"updated": now, "order": "por capítulo; cada localización = 5 propuestas A–E + variantes sin tinta y restaurada", "tasks": queue},
              open(os.path.join(dst, "TASK_QUEUE.json"), "w"), ensure_ascii=False, indent=1)
    json.dump({"updated": now, "locations_total": len(LOCS), "locations_completed": done_locs, "proposals_generated": total_props,
               "proposals_target": len(LOCS) * 5, "variants_per_proposal": 2},
              open(os.path.join(dst, "PROGRESS.json"), "w"), ensure_ascii=False, indent=1)
    json.dump({"updated": now, "source": "Mapa del viaje enviado por Andy (24 dic 2026) + estación ficticia Asagao del demo", "locations": man},
              open(os.path.join(dst, "LOCATION_MANIFEST.json"), "w"), ensure_ascii=False, indent=1)
    return done_locs, total_props


if __name__ == "__main__":
    import sys
    print(write_all(sys.argv[1]))
