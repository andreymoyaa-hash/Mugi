"""Verifica la demo de Sumi:  python verificacion/ejecutar.py   (usa Google Chrome sin ventana y puertos libres)

Sin argumentos corre todas las partes a la vez; también se puede pedir una de PARTES."""
import functools, hashlib, json, pathlib, subprocess, sys, threading, time
AQUI = pathlib.Path(__file__).resolve().parent; DEMO = AQUI.parent; RAIZ = DEMO.parents[1]
CAPAS = RAIZ / 'assets/propuestas/sumi_capas_v02'; V03 = RAIZ / 'assets/propuestas/sumi_v01/sumi_pose_maestra_v03.png'
PARTES = ('geometria', 'huecos-0', 'huecos-1', 'huecos-2', 'movimiento', 'pagina')
if len(sys.argv) < 2:
    sys.stdout.reconfigure(encoding='utf-8')
    ps = [subprocess.Popen([sys.executable, '-X', 'utf8', __file__, p], stdout=subprocess.PIPE, stderr=subprocess.STDOUT) for p in PARTES]
    for p in ps: print(p.communicate()[0].decode('utf-8', 'replace'), end='')
    todo = [r for p in PARTES for r in json.loads((AQUI / f'resultados-{p}.json').read_text(encoding='utf-8'))]
    print('TOTAL', sum(r['pasa'] for r in todo), '/', len(todo)); sys.exit(any(p.returncode for p in ps))
PARTE = sys.argv[1]; (AQUI / f'resultados-{PARTE}.json').unlink(missing_ok=True)
sys.dont_write_bytecode = True; sys.path[:0] = [str(AQUI), str(DEMO)]; sys.stdout.reconfigure(encoding='utf-8')
import servidor
from cdp import Chrome
class Manejador(servidor.Manejador):
    def do_GET(s):
        if s.path != '/v03.png': return super().do_GET()
        b = V03.read_bytes(); s.send_response(200); s.send_header('Content-Type', 'image/png'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
    def log_message(s, *a): pass
srv = servidor.Servidor(('127.0.0.1', 0), functools.partial(Manejador, directory=str(DEMO)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/'; CAP = DEMO / 'capturas'; CAP.mkdir(exist_ok=True)
c = Chrome(); res = []
def ok(n, v, x=''): res.append({'prueba': n, 'pasa': bool(v), 'detalle': x}); print('OK   ' if v else 'FALLA', n, x, flush=True)
def abrir(url=URL, w=1280, h=900, mob=False, dpr=1):
    c.cmd('Emulation.setDeviceMetricsOverride', width=w, height=h, deviceScaleFactor=dpr, mobile=mob); c.cmd('Page.navigate', url=url)
    for _ in range(100):
        time.sleep(.1)
        if c.js('!!window.__sumi'): return
    raise RuntimeError('la demo no cargó')
def clic(sel):
    x, y = c.js(f'(()=>{{const e=document.querySelector({json.dumps(sel)});e.scrollIntoView({{block:"nearest"}});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}})()')
    for t in ('mousePressed', 'mouseReleased'): c.cmd('Input.dispatchMouseEvent', type=t, x=x, y=y, button='left', clickCount=1)
AYUDA = r'''(async()=>{const A=SumiAnimado,N=1024,k=()=>{const e=document.createElement('canvas');e.width=e.height=N;return e.getContext('2d',{willReadFrequently:true})};
const v=new Image();v.src='/v03.png';await v.decode();const kv=k();kv.drawImage(v,0,0);const V=kv.getImageData(0,0,N,N).data,kt=k(),ZONAS=[[300,752,400,862],[392,480,664,512],[340,800,735,870]]; // raíz de la cola, cuello y ruedo
const T=window.T={V,datos(p){A.dibujar(kt,__sumi.piezas,{...A.NEUTRAL,...p});return kt.getImageData(0,0,N,N).data},
 dif(d){let n=0;for(let i=0;i<d.length;i+=4)if(d[i]!=V[i]||d[i+1]!=V[i+1]||d[i+2]!=V[i+2]||d[i+3]!=V[i+3])n++;return n},
 real(){return T.dif(__sumi.lienzo.getImageData(0,0,N,N).data)},
 // Transparencia encerrada por el dibujo: componentes sin salida al borde.
 huecos(d){const s=new Uint8Array(N*N),st=[0];s[0]=1;const f=()=>{while(st.length){const q=st.pop(),x=q%N,y=q/N|0;for(const m of [x&&q-1,x<N-1&&q+1,y&&q-N,y<N-1&&q+N])if(m&&!s[m]&&!d[m*4+3]){s[m]=1;st.push(m)}}};f();
  const r=[];for(let i=1;i<N*N;i++)if(!s[i]&&!d[i*4+3]){let n0=0;s[i]=1;st.push(i);const q0=[];while(st.length){const q=st.pop();q0.push(q);n0++;for(const m of [q-1,q+1,q-N,q+N])if(!s[m]&&!d[m*4+3]){s[m]=1;st.push(m)}}r.push([i%N,i/N|0,n0])}return r},
 // Interior de v03 (a más de una celda, 8 px, del contorno) que quedó transparente en una unión.
 dentro:null,muescas(d){if(!T.dentro){let a=new Uint8Array(N*N);for(let i=0;i<N*N;i++)a[i]=V[i*4+3]?1:0;for(let n=0;n<8;n++){const b=a.slice();for(let i=N;i<N*N-N;i++)if(a[i]&&!(a[i-1]&&a[i+1]&&a[i-N]&&a[i+N]))b[i]=0;a=b}T.dentro=a.map((v,i)=>v&&ZONAS.some(z=>i%N>=z[0]&&i%N<=z[2]&&(i/N|0)>=z[1]&&(i/N|0)<=z[3])?1:0)}
  let n=0;for(let i=0;i<N*N;i++)if(T.dentro[i]&&!d[i*4+3])n++;return n}};
return true})()'''
try:
    if PARTE == 'geometria':
        # 1. Originales
        sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
        arte = sorted((DEMO / 'art').glob('*.png'))
        ok('las 9 capas son copias idénticas de sumi_capas_v02', len(arte) == 9 and all(sha(p) == sha(CAPAS / p.name) for p in arte))
        abrir(); c.js(AYUDA)
        # 2. Neutral = v03
        n = c.js('T.dif(T.datos({}))'); ok('la pose neutral coincide con la v03', n == 0, f'{n} píxeles distintos de 1.048.576')
        # 7. Lámina de extremos
        abrir(w=1500, h=1000); c.js(r'''(()=>{const A=SumiAnimado,L=A.LIMITES,b='boca_cerrada_amable',g=Math.ceil(L.cabeza*2.6);document.body.innerHTML='';document.body.style.cssText='display:block;padding:0;margin:0;background:#c8d4dc';const k=document.createElement('canvas');k.width=1500;k.height=1000;k.style.cssText='width:1500px;height:1000px;display:block';document.body.append(k);const x=k.getContext('2d'),t=document.createElement('canvas');t.width=t.height=1024;const y=t.getContext('2d');x.font='18px system-ui';
        [['Neutral v03',{}],['Exhala',{torso:5,cabeza:5,boca:b}],['Cola −'+-L.cola[0]+'°',{cola:L.cola[0],boca:b}],['Cola +'+L.cola[1]+'°',{cola:L.cola[1],boca:b}],['Cabeza −'+L.cabeza+'°',{giro:-L.cabeza,cabeza:g,boca:b}],['Todo al tope',{giro:L.cabeza,cabeza:g+5,torso:5,cola:L.cola[0],boca:b,ojos:'ojos_cerrados'}]].forEach(([n,p],i)=>{A.dibujar(y,__sumi.piezas,{...A.NEUTRAL,...p});const X=i%3*500,Y=(i/3|0)*500;x.drawImage(t,120,60,800,940,X+50,Y+30,400,470);x.fillText(n,X+12,Y+24)})})()''')
        c.shot(str(CAP / 'extremos.png'))
    elif PARTE.startswith('huecos'):
        k = int(PARTE[-1]); abrir(); c.js(AYUDA)
        # 3. Huecos en todo el rango permitido (y más allá, como margen)
        L = c.js('SumiAnimado.LIMITES')
        barrido = r'''((TO,CO,CA)=>{const base=T.huecos(T.datos({})).length,mal=[];let n=0,max=0;
        for(const to of TO)for(const co of CO)for(const ca of CA)for(const ex of [0,1]){const cabeza=to+ex+Math.ceil(Math.abs(ca)*2.6),d=T.datos({torso:to,cabeza,giro:ca,cola:co}),h=T.huecos(d),m=T.muescas(d);n++;if(h.length!=base||m)mal.push({to,co,ca,ex,h:h.slice(0,4),m})}return{n,base,mal:mal.length,ej:mal.slice(0,6)}})'''
        pasos = lambda m, n: [round(-m + 2 * m * i / n, 3) for i in range(n + 1)]
        r = c.js(f"{barrido}({list(range(k, L['torso'] + 1, 3))},{[-4, -3, -2, -1, 0, 1, 2]},{pasos(L['cabeza'], 4)})")
        assert L['cola'] == [-4, 2]; ok('sin huecos nuevos ni muescas en el rango de movimiento (tercio ' + str(k + 1) + ')', r['mal'] == 0, r)
    elif PARTE == 'movimiento':
        abrir(); L = c.js('SumiAnimado.LIMITES')
        # 4. Movimiento simulado: 10 minutos por estado
        s = c.js(r'''(()=>{const o={};for(const id of Object.keys(SumiAnimado.ESTADOS)){let z=12345;const m=new SumiAnimado.Motor(()=>(z=(z*16807)%2147483647)/2147483647);m.cambiar(id);
        const r={torso:[9,-9],cola:[9,-9],giro:[9,-9],sep:9,salto:0,saltoCabeza:0,quieta:0,ojos:{}},b=[];let pr=null,n=0;for(let t=0;t<600;t+=1/60){m.avanzar(1/60);const p=m.pose();if(m.parpadeos.at(-1)!==b.at(-1))b.push(m.parpadeos.at(-1));
        if(t<3)continue;n++;for(const q of['torso','cola','giro']){r[q][0]=Math.min(r[q][0],p[q]);r[q][1]=Math.max(r[q][1],p[q])}r.sep=Math.min(r.sep,p.cabeza-p.torso);if(!p.cola)r.quieta++;r.ojos[p.ojos]=(r.ojos[p.ojos]||0)+1;if(pr)r.salto=Math.max(r.salto,Math.abs(p.torso-pr.torso)),r.saltoCabeza=Math.max(r.saltoCabeza,Math.abs(p.cabeza-pr.cabeza));pr=p}
        r.quieta=+(r.quieta/n).toFixed(2);const i=b.slice(1).map((v,j)=>v-b[j]);r.parpadeos=b.length;r.min=+Math.min(...i,99).toFixed(2);r.max=+Math.max(...i,0).toFixed(2);r.dobles=i.filter(v=>v<1).length;r.unicos=new Set(i.map(v=>v.toFixed(1))).size;for(const q of['torso','cola','giro'])r[q]=r[q].map(v=>+v.toFixed(2));r.salto=+r.salto.toFixed(2);o[id]=r}return o})()''')
        for k, v in s.items(): print('    ', k, v)
        mov = [s[k] for k in ('reposo', 'contento', 'descanso')]
        ok('respiración entre 0 y el tope, con pasos de 1 px (cabeza, hasta 2)', all(v['torso'] == [0, L['torso']] and v['salto'] <= 1 and v['saltoCabeza'] <= 2 for v in mov))
        ok('la cabeza nunca se levanta respecto del torso', all(v['sep'] >= 0 for v in s.values()))
        ok('cola dentro del tope y con pausas', all(L['cola'][0] <= v['cola'][0] < -1 and .5 < v['cola'][1] <= L['cola'][1] and .2 < v['quieta'] < .95 for v in mov), {k: s[k]['quieta'] for k in s})
        ok('cabeza dentro del tope', all(max(map(abs, v['giro'])) <= L['cabeza'] for v in mov))
        ok('parpadeo irregular (2,8 a 5,5 s, con algunos dobles)', all(s[k]['unicos'] > 15 and s[k]['max'] < 6 and 0 < s[k]['dobles'] < s[k]['parpadeos'] / 4 for k in ('reposo', 'contento')), {k: [s[k]['parpadeos'], s[k]['dobles']] for k in ('reposo', 'contento')})
        ok('descanso mantiene los ojos cerrados', list(s['descanso']['ojos']) == ['ojos_cerrados'])
        ok('neutral queda inmóvil y sin parpadeo', s['neutral']['quieta'] == 1 and s['neutral']['parpadeos'] == 0 and s['neutral']['torso'] == [0, 0] and list(s['neutral']['ojos']) == ['ojos_abiertos'])
    else:
        abrir(); c.js(AYUDA)
        # 5. Botones reales
        MED = '(()=>{const r=s=>{const b=document.querySelector(s).getBoundingClientRect();return[b.left,b.top,b.right,b.bottom].map(Math.round)};return[document.documentElement.scrollWidth,r(".escena"),r("#sumi")]})()'
        CABE = '((w,[s,e,k])=>s<=w&&e[2]<=w&&k[0]>=e[0]&&k[1]>=e[1]&&k[2]<=e[2]&&k[3]<=e[3])(%d,' + MED + ')'
        ok('Sumi entero y sin desborde en escritorio', c.js(CABE % 1280), c.js(MED))
        pose = 'JSON.stringify(__sumi.motor.pose())'; est = 'document.querySelector("#estado").textContent'
        for k, ojos, boca in (('contento', 'ojos_abiertos', 'boca_v03_abierta'), ('descanso', 'ojos_cerrados', 'boca_cerrada_amable'), ('reposo', 'ojos_abiertos', 'boca_cerrada_amable')):
            clic(f'[data-estado={k}]'); time.sleep(.5); m = c.js('({o:__sumi.motor.estado.ojos,b:__sumi.motor.boca,id:__sumi.motor.id})')
            a = c.js(f'document.querySelector("[data-estado={k}]").getAttribute("aria-pressed")')
            ok(f'botón {k}', m == {'o': ojos, 'b': boca, 'id': k} and a == 'true'); c.shot(str(CAP / f'{k}.png'))
        vistas = set()
        for _ in range(12): vistas.add(c.js(pose)); time.sleep(.15)
        ok('la animación corre en la página', len(vistas) > 2, f'{len(vistas)} poses')
        clic('#pausa'); a = c.js(pose); time.sleep(1.5); ok('Pausar congela la pose', a == c.js(pose), c.js(est))
        clic('#pausa'); time.sleep(1.5); ok('Continuar reanuda', a != c.js(pose))
        clic('[data-estado=neutral]'); time.sleep(3); n = c.js('T.real()'); ok('botón Neutral v03: el lienzo visible coincide con la v03', n == 0, f'{n} píxeles distintos'); c.shot(str(CAP / 'neutral.png'))
        clic('[data-estado=reposo]'); time.sleep(1.5); clic('#reducir'); q = set()
        for _ in range(12): q.add(c.js(pose)); time.sleep(.5)
        ok('Reducir movimiento deja la figura quieta', len(q) == 1, c.js(est)); c.shot(str(CAP / 'movimiento-reducido.png'))
        clic('[data-estado=descanso]'); ok('se puede cambiar de estado con movimiento reducido', c.js('__sumi.motor.pose().ojos') == 'ojos_cerrados')
        c.cmd('Emulation.setEmulatedMedia', features=[{'name': 'prefers-reduced-motion', 'value': 'reduce'}]); abrir(); ok('respeta la preferencia del sistema', c.js('__sumi.motor.reducido')); c.cmd('Emulation.setEmulatedMedia', features=[])
        # 6. Móvil, archivo local y errores
        abrir(w=390, h=844, mob=True, dpr=2); time.sleep(.5); ok('Sumi entero y sin desborde en móvil (390 px)', c.js(CABE % 390), c.js(MED)); c.shot(str(CAP / 'movil.png'))
        p = c.js('(()=>{const r=document.querySelector("#sumi").getBoundingClientRect(),f=getComputedStyle(document.querySelector("#sumi")).objectFit;return f})()'); ok('conserva las proporciones', p == 'contain')
        abrir((DEMO / 'index.html').as_uri()); time.sleep(.5); ok('abre con doble clic, sin servidor', c.js('__sumi.motor.t>0'))
    pr = c.problems(); ok('sin errores ni recursos faltantes', not pr, pr[:4])
except Exception as e: ok('la verificación terminó', False, repr(e)[:700])
finally: c.close()
(AQUI / f'resultados-{PARTE}.json').write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8')
sys.exit(0 if all(r['pasa'] for r in res) else 1)
