"""render.py <modulo> [propuestas] · genera propuestas de una localización y una hoja de contacto"""
import sys, os, json, importlib, time
sys.path.insert(0, "/home/user/ad/tools")
from PIL import Image, ImageDraw, ImageFont
from pxl import up, FONT_GOTHIC
import pipeline

OUT = os.environ.get("ART_OUT", "/home/user/ad/out/backgrounds")


class _M: pass


def run(modname, which="abcde", only=None):
    mod = importlib.import_module(modname)
    if hasattr(mod, "LOCS"):
        for loc, props, info in mod.LOCS:
            if only and only not in loc["id"]:
                continue
            m = _M(); m.LOCATION, m.PROPOSALS, m.INFO = loc, props, info
            run_one(m, which)
        return
    run_one(mod, which)


def run_one(mod, which):
    loc = mod.LOCATION
    base = os.path.join(OUT, loc["id"])
    os.makedirs(base, exist_ok=True)
    sheet_imgs = []
    for p in which:
        t = time.time()
        s = mod.PROPOSALS[p]()
        info = dict(mod.INFO[p])
        info.update({"location": loc["id"], "proposal": p.upper()})
        outdir = os.path.join(base, f"proposal-{p}")
        comp, meta = pipeline.export(s, outdir, info)
        # variantes de tinta para todas las propuestas (no sustituyen la propuesta)
        er = s.meta.get("exit_rect")
        lost = pipeline.ink_loss(comp, s, seed=s.seed, erase_rect=er)
        rest = pipeline.restored(comp, s, seed=s.seed, door_rect=er)
        os.makedirs(os.path.join(outdir, "variants"), exist_ok=True)
        pipeline.save_webp(up(lost.to_image(), 2), os.path.join(outdir, "variants", "sin_tinta.webp"))
        pipeline.save_webp(up(rest.to_image(), 2), os.path.join(outdir, "variants", "restaurada.webp"))
        meta["variants"] = {"sin_tinta": "variants/sin_tinta.webp", "restaurada": "variants/restaurada.webp"}
        json.dump(meta, open(os.path.join(outdir, "metadata.json"), "w"), ensure_ascii=False, indent=1)
        sheet_imgs.append((p, comp.to_image()))
        print(p, "ok", round(time.time() - t, 1), "s")
    json.dump(loc, open(os.path.join(base, "location.json"), "w"), ensure_ascii=False, indent=1)
    # hoja de contacto para inspección
    W = 1280
    rows = []
    for p, im in sheet_imgs:
        k = W / im.width
        rows.append((p, im.resize((W, round(im.height * k)), Image.NEAREST)))
    H = sum(r.height + 4 for _, r in rows)
    sh = Image.new("RGB", (W, H), (0, 0, 0))
    y = 0
    for p, r in rows:
        sh.paste(r, (0, y))
        ImageDraw.Draw(sh).text((6, y + 4), p.upper(), fill=(255, 255, 0), font=ImageFont.truetype(FONT_GOTHIC, 22))
        y += r.height + 4
    sh.save(f"/tmp/sheet_{loc['id']}.png")


if __name__ == "__main__":
    run(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "abcde", sys.argv[3] if len(sys.argv) > 3 else None)
