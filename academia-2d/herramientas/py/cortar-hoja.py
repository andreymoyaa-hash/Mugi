"""Corta una hoja 2x2 de Gemini con fondo magenta en celdas transparentes.
uso: python3 cortar-hoja.py hoja.jpg salida_prefijo [--celda 384] [--alto 300]
Quita el magenta (con tolerancia para JPEG), recorta, escala con vecino más cercano
a un alto común y apoya los pies en una línea de suelo común (fila 362 de 384)."""
import sys, numpy as np
from PIL import Image
def key(im):
    a=np.asarray(im.convert('RGB')).astype(int)
    d=np.sqrt((a[...,0]-255)**2+(a[...,1]-0)**2+(a[...,2]-255)**2)
    bg=d<115
    alpha=np.where(bg,0,255).astype(np.uint8)
    # halo: pixeles tenidos de magenta pegados al fondo -> transparentes
    t=np.zeros_like(bg); t[1:]|=bg[:-1]; t[:-1]|=bg[1:]; t[:,1:]|=bg[:,:-1]; t[:,:-1]|=bg[:,1:]
    r,g,b=a[...,0],a[...,1],a[...,2]
    halo=t & (d<185) & ((r+b)/2-g>110)
    alpha[halo]=0
    rgba=np.dstack([a.astype(np.uint8),alpha])
    return Image.fromarray(rgba,'RGBA')
def cells(path):
    im=Image.open(path); W,H=im.size
    out=[]
    for j in range(2):
        for i in range(2):
            c=im.crop((i*W//2,j*H//2,(i+1)*W//2,(j+1)*H//2))
            out.append(key(c))
    return out
def normalize(cs, celda=384, suelo=362, alto=None):
    boxes=[c.getbbox() for c in cs]
    hs=[b[3]-b[1] for b in boxes]
    ref=max(hs)
    s=(alto or 300)/ref
    res=[]
    for c,b in zip(cs,boxes):
        cr=c.crop(b)
        w,h=cr.size
        cr=cr.resize((max(1,round(w*s)),max(1,round(h*s))),Image.NEAREST)
        canvas=Image.new('RGBA',(celda,celda),(0,0,0,0))
        # centrado horizontal por el torso: usar el centro del bbox
        x=celda//2-cr.size[0]//2; y=suelo-cr.size[1]
        canvas.paste(cr,(x,y),cr)
        res.append(canvas)
    return res,s
if __name__=='__main__':
    cs=[]
    args=[a for a in sys.argv[1:] if not a.startswith('--')]
    *hojas,pref=args
    for h in hojas: cs+=cells(h)
    res,s=normalize(cs)
    for k,r in enumerate(res,1): r.save(f'{pref}{k:02d}.png')
    print('escala',round(s,3),'celdas',len(res))
