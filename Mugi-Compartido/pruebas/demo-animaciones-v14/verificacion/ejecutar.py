r"""Corre todas las pruebas y escribe RESULTADOS.md con el SHA-256 de los archivos probados.

    python verificacion\ejecutar.py

Necesita Python 3 y Google Chrome. No instala nada, no usa internet salvo la tipografía del juego,
y no hace falta tener la demo encendida: cada prueba abre su propio servidor en un puerto libre.
"""
import concurrent.futures as cf,datetime,hashlib,json,pathlib,subprocess,sys,time
sys.stdout.reconfigure(encoding='utf-8')
AQUI=pathlib.Path(__file__).resolve().parent; DEMO=AQUI.parent; RAIZ=DEMO.parents[1]
PRUEBAS=['prueba_ataques','prueba_historia','prueba_hud','prueba_carga','prueba_inicio','prueba_nitidez','prueba_fondo2x']
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def archivos(): return {p.relative_to(DEMO).as_posix():sha(p) for p in sorted(DEMO.rglob('*')) if p.is_file() and not {'verificacion','capturas','__pycache__'}&set(p.relative_to(DEMO).parts)}
def correr(n):
    t=time.time(); viejo=AQUI/'resultados'/(n+'.json'); viejo.unlink(missing_ok=True)
    r=subprocess.run([sys.executable,'-X','utf8',str(AQUI/(n+'.py'))],capture_output=True,text=True,encoding='utf8')
    print(f'--- {n} ({time.time()-t:.0f} s)\n{r.stdout}{r.stderr}',flush=True)
    return n,json.load(open(viejo,encoding='utf8')) if viejo.exists() else [{'prueba':'la prueba se ejecutó','pasa':False,'detalle':r.stderr[-500:]}]
def originales():
    out=[]; v=RAIZ/'assets/animaciones_v14/01_Demo_Actual_v14'; mal=[p.relative_to(DEMO).as_posix() for p in (DEMO/'art/mugi').rglob('*') if p.is_file() and p.suffix in('.png','.json','.js') and not((v/p.relative_to(DEMO)).is_file() and sha(v/p.relative_to(DEMO))==sha(p))]
    n=len(list((DEMO/'art/mugi').rglob('*.png'))); out.append({'prueba':'Mugi: los dibujos y datos son idénticos a v14','pasa':not mal and n>=13,'detalle':{'png':n,'distintos':mal}})
    f='art/fondos/asagao-prueba.jpg'; out.append({'prueba':'el fondo anterior se conserva, idéntico al de app','pasa':sha(DEMO/f)==sha(RAIZ/'app'/f),'detalle':''})
    out.append({'prueba':'el fondo nuevo es idéntico al original de Gemini','pasa':sha(DEMO/'art/fondos/asagao-prueba-2x.jpg')==sha(RAIZ/'assets/propuestas/Gemini_Generated_Image_56852e10069cf39e.jpeg'),'detalle':''}); return 'originales',out
if __name__=='__main__':
    antes=archivos(); t=time.time()
    # de a tres: con más Chrome a la vez los tiempos de la ulti dejan de ser confiables
    with cf.ThreadPoolExecutor(3) as ex: todo=list(ex.map(correr,PRUEBAS))
    todo.append(originales()); igual=archivos()==antes
    todo.append(('copia',[{'prueba':'los archivos no cambiaron durante las pruebas','pasa':igual,'detalle':''}]))
    n=sum(len(r) for _,r in todo); b=sum(x['pasa'] for _,r in todo for x in r)
    L=['# Resultados de las pruebas','',f'{datetime.datetime.now():%Y-%m-%d %H:%M} · **{b} de {n}** comprobaciones pasaron · {time.time()-t:.0f} s','','Repetir: `python verificacion\\ejecutar.py` desde la carpeta de la demo. Capturas en `verificacion/capturas/`.','']
    for g,r in todo:
        L+=[f'## {g}','','| | Comprobación | Medido |','|---|---|---|']+[f"| {'✓' if x['pasa'] else '✗ FALLA'} | {x['prueba']} | {json.dumps(x['detalle'],ensure_ascii=False)[:260].replace('|','/') if x['detalle'] not in('',None) else ''} |" for x in r]+['']
    L+=['## Copia exacta que se probó (SHA-256)','','| Archivo | SHA-256 |','|---|---|']+[f'| `{k}` | `{v}` |' for k,v in antes.items()]
    (AQUI/'RESULTADOS.md').write_text('\n'.join(L)+'\n',encoding='utf8'); print(f'{b} de {n} pasaron. Detalle: verificacion/RESULTADOS.md'); sys.exit(0 if b==n else 1)
