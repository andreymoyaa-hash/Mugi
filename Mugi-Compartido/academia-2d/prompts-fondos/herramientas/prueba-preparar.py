"""Prueba de preparar-fondo.py con imágenes sintéticas. Uso: python3 -I prueba-preparar.py"""
import json, pathlib, subprocess, sys, tempfile
from PIL import Image, ImageDraw

AQUI = pathlib.Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
    ent, sal = pathlib.Path(tmp, "in"), pathlib.Path(tmp, "out")
    ent.mkdir()
    W, H = 1536, 658  # 21:9 como sale de las apps
    esc = Image.linear_gradient("L").resize((W, H)).convert("RGB")
    ImageDraw.Draw(esc).rectangle((0, int(H * .76), W, H), fill=(80, 90, 110))
    esc.save(ent / "099-escena.jpg", quality=85)
    med = Image.new("RGB", (W, H), (255, 0, 255))
    d = ImageDraw.Draw(med)
    d.rectangle((0, int(H * .76), W, H), fill=(80, 90, 110))   # suelo
    d.rectangle((1200, 200, 1450, int(H * .76)), fill=(200, 60, 50))  # edificio a la derecha
    med.save(ent / "099-medio.png")
    subprocess.run([sys.executable, "-I", str(AQUI / "preparar-fondo.py"), str(ent), str(sal),
                    "--arreglar-costura", "64"], check=True, capture_output=True)
    inf = json.loads((sal / "099" / "informe.json").read_text())
    m = Image.open(sal / "099" / "099-medio_1x.png")
    alfas = {v for v, n in enumerate(m.getchannel("A").histogram()) if n}
    fallas = []
    if m.size != (640, 270): fallas.append("tamaño 1x")
    if Image.open(sal / "099" / "099-medio_2x.png").size != (1280, 540): fallas.append("tamaño 2x")
    if not alfas <= {0, 255}: fallas.append("hay semitransparencia")
    if abs(inf["medio"]["suelo_y_1x"] - 206) > 8: fallas.append(f"suelo en {inf['medio']['suelo_y_1x']}")
    if inf["medio"]["combate_ocupado_pct"] > 1: fallas.append("combate ocupado")
    if inf["medio"]["avisos"]: fallas.append(f"avisos inesperados: {inf['medio']['avisos']}")
    if inf["escena"]["costura"] >= 12: fallas.append("costura sin arreglar")
    print("bien" if not fallas else "FALLA: " + "; ".join(fallas))
    sys.exit(1 if fallas else 0)
