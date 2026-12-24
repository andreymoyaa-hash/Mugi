import os, json, glob, sys
sys.path.insert(0, "/home/user/ad/tools")
from PIL import Image
import pipeline
OUT = os.environ.get("ART_OUT", "/home/user/ad/out/backgrounds")
for mp in sorted(glob.glob(os.path.join(OUT, "*", "proposal-*", "metadata.json"))):
    d = os.path.dirname(mp)
    m = json.load(open(mp))
    dst = os.path.join(d, "preview", "combate.webp")
    if os.path.exists(dst) and "--force" not in sys.argv and "combat" in m.get("files", {}):
        continue
    im = Image.open(os.path.join(d, "optimizada_2x.webp")).convert("RGBA")
    pipeline.save_webp(pipeline.combat_preview(im, m), dst)
    m["files"]["combat"] = "preview/combate.webp"
    json.dump(m, open(mp, "w"), ensure_ascii=False, indent=1)
print("ok")
