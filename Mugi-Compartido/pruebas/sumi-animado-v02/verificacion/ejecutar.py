"""Verifica la demo de Sumi:  python verificacion/ejecutar.py   (usa Google Chrome sin ventana y puertos libres)

Sin argumentos corre todas las partes a la vez; también se puede pedir una de PARTES."""
import functools, hashlib, json, pathlib, subprocess, sys, threading, time
AQUI = pathlib.Path(__file__).resolve().parent; DEMO = AQUI.parent; RAIZ = DEMO.parents[1]
CAPAS = RAIZ / 'assets/propuestas/sumi_capas_v02'; BOCAS = RAIZ / 'assets/propuestas/sumi_capas_v03'; V03 = RAIZ / 'assets/propuestas/sumi_v01/sumi_pose_maestra_v03.png'
PARTES = ('geometria', 'huecos-0', 'huecos-1', 'huecos-2', 'movimiento', 'pagina', 'bocas', 'dialogo')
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
        ref = V03 if s.path == '/v03.png' else BOCAS / 'recomposiciones' / s.path[5:] if s.path.startswith('/ref/') else None
        if not ref: return super().do_GET()
        b = ref.read_bytes(); s.send_response(200); s.send_header('Content-Type', 'image/png'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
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
        ok('las 12 capas son copias idénticas (9 de v02 y 3 bocas de v03)', len(arte) == 12 and all(sha(p) == sha((BOCAS if (BOCAS / p.name).exists() else CAPAS) / p.name) for p in arte))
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
    elif PARTE == 'bocas':
        abrir(); c.js(AYUDA)
        # Recomposición de cada boca nueva contra la referencia entregada
        r = c.js(r'''(async()=>{const o={};for(const n of ['boca_apertura_pequena','boca_apertura_mediana','boca_redondeada_pequena']){const i=new Image();i.src='/ref/recomp_'+n+'.png';await i.decode();const k=new OffscreenCanvas(1024,1024).getContext('2d');k.drawImage(i,0,0);const a=k.getImageData(0,0,1024,1024).data,b=T.datos({boca:n});let d=0;for(let j=0;j<a.length;j+=4)if(a[j]!=b[j]||a[j+1]!=b[j+1]||a[j+2]!=b[j+2]||a[j+3]!=b[j+3])d++;o[n]=d}return o})()''')
        ok('cada boca nueva coincide con su recomposición de referencia', not any(r.values()), r)
        # Cambiar de boca solo toca la zona de la boca, con cualquier párpado y a cualquier altura de la respiración
        r = c.js(r'''(()=>{const E=['ojos_abiertos','ojos_apertura_intermedia','ojos_medio_cerrados','ojos_cerrados'],B=['boca_apertura_pequena','boca_apertura_mediana','boca_redondeada_pequena'],N=1024;let fuera=0,nariz=0,n=0,z=[N,N,0,0],px=0;
        const nz=T.datos({boca:'boca_cerrada_amable'}),oscuro=[];for(let y=345;y<378;y++)for(let x=553;x<598;x++){const j=(y*N+x)*4;if(nz[j]+nz[j+1]+nz[j+2]<330)oscuro.push([x,y])}
        for(const [to,E2] of [[0,E],[3,E.slice(0,1)],[5,E.slice(0,1)]])for(const ojos of E2){const a=T.datos({torso:to,cabeza:to,ojos,boca:'boca_cerrada_amable'});for(const [x,y] of oscuro)for(let q=0;q<4;q++)if(a[((y+to)*N+x)*4+q]!=nz[(y*N+x)*4+q])nariz++;
        for(const boca of B){const b=T.datos({torso:to,cabeza:to,ojos,boca});n++;for(let j=0;j<a.length;j+=4)if(a[j]!=b[j]||a[j+1]!=b[j+1]||a[j+2]!=b[j+2]||a[j+3]!=b[j+3]){const x=j/4%N,y=(j/4/N|0)-to;px++;z=[Math.min(z[0],x),Math.min(z[1],y),Math.max(z[2],x),Math.max(z[3],y)];if(x<520||x>613||y<378||y>456)fuera++;if(y<378)nariz++}}}
        return{n,fuera,nariz,pixelesNariz:oscuro.length,zona:z}})()''')
        ok('al cambiar de boca no cambia ningún píxel fuera de ella', r['fuera'] == 0 and r['n'] == 18, r); ok('la nariz es idéntica con todas las bocas', r['nariz'] == 0 and r['pixelesNariz'] > 500, r['pixelesNariz'])
        abrir(w=1500, h=420); c.js(r'''(()=>{document.body.innerHTML='';document.body.style.cssText='display:block;padding:0;margin:0;background:#c8d4dc';const k=document.createElement('canvas');k.width=1500;k.height=420;k.style.cssText='width:1500px;height:420px;display:block';document.body.append(k);const x=k.getContext('2d'),t=document.createElement('canvas');t.width=t.height=1024;const y=t.getContext('2d');x.font='18px system-ui';x.imageSmoothingEnabled=false;[['Cerrada','boca_cerrada_amable'],['Pequeña','boca_apertura_pequena'],['Mediana','boca_apertura_mediana'],['Redondeada','boca_redondeada_pequena']].forEach(([n,boca],i)=>{SumiAnimado.dibujar(y,__sumi.piezas,{...SumiAnimado.NEUTRAL,boca});x.drawImage(t,380,250,360,360,i*375+7,45,360,360);x.fillText(n,i*375+12,30)})})()''')
        c.shot(str(CAP / 'bocas.png'))
    elif PARTE == 'dialogo':
        abrir()
        # 300 diálogos simulados
        r = c.js(r'''(()=>{let z=777;const m=new SumiAnimado.Motor(()=>(z=(z*16807)%2147483647)/2147483647),o={fin:0,rep:0,giro:0,salto:0,red:[9,0],dur:[99,0],pausas:[9,0],corta:9,ciclos:{},par:0,aire:new Set(),cola:0};
        for(let i=0;i<300;i++){for(let k=0;k<400;k++)m.avanzar(1/60);const p0=m.parpadeos.at(-1);m.hablar();let t=0,ant=m.boca,tb=0,red=0,pau=0,pc=m.pose().cabeza;
        while(m.habla&&t<30){m.avanzar(1/60);t+=1/60;const p=m.pose();o.aire.add(p.torso);if(p.cola)o.cola++;o.salto=Math.max(o.salto,Math.abs(p.cabeza-pc));pc=p.cabeza;if(t>1.2)o.giro=Math.max(o.giro,Math.abs(p.giro));o.ciclos[p.boca]=(o.ciclos[p.boca]||0)+1;
        if(p.boca!==ant){if(ant==='boca_cerrada_amable'&&tb>.3&&t>.5)pau++;else if(t>.5)o.corta=Math.min(o.corta,tb);if(p.boca==='boca_redondeada_pequena')red++;ant=p.boca;tb=0}tb+=1/60}
        if(m.boca==='boca_cerrada_amable'&&!m.habla)o.fin++;if(m.parpadeos.at(-1)!==p0)o.par++;o.red=[Math.min(o.red[0],red),Math.max(o.red[1],red)];o.dur=[Math.min(o.dur[0],t),Math.max(o.dur[1],t)];o.pausas=[Math.min(o.pausas[0],pau),Math.max(o.pausas[1],pau)]}
        o.aire=[...o.aire].sort();return o})()''')
        print('    ', r)
        ok('los 300 diálogos terminan con la boca cerrada', r['fin'] == 300, r['dur']); ok('usa solo las cuatro bocas; la redondeada, una vez por diálogo', len(r['ciclos']) == 4 and 'boca_v03_abierta' not in r['ciclos'] and r['red'] == [1, 1], r['ciclos'])
        ok('hay pausas y ninguna boca dura menos de 60 ms', r['pausas'][0] >= 2 and r['corta'] >= .06, [r['pausas'], r['corta']])
        ok('respiración, cola y parpadeo siguen durante el diálogo', r['aire'] == list(range(6)) and r['cola'] > 0 and r['par'] > 250, r['par'])
        ok('la cabeza no gira y baja o sube 2 px por cuadro como máximo', r['giro'] < .06 and r['salto'] <= 2, [r['giro'], r['salto']])
        # Botón real: se registra cada cuadro del lienzo visible
        c.js(r'''(()=>{const m=__sumi.motor,leer=()=>{const p=m.pose();return{p,d:__sumi.lienzo.getImageData(553,345+p.cabeza,45,33).data}};window.reg={n:0,mal:0,bocas:new Set(),fin:false};let ref=null;m.cabeza=null;m.esperaCabeza=99;(function f(){if(m.habla){reg.hubo=1;const {p,d}=leer();if(p.giro===0){ref=ref||d;reg.n++;if(d.some((v,i)=>v!==ref[i]))reg.mal++}reg.bocas.add(p.boca)}else if(reg.hubo)reg.fin=true;requestAnimationFrame(f)})()})()''')
        clic('#dialogo'); time.sleep(.2); est = 'document.querySelector("#estado").textContent'; ap = 'document.querySelector("#dialogo").getAttribute("aria-pressed")'
        ok('el botón inicia el diálogo', c.js(ap) == 'true' and 'diálogo' in c.js(est), c.js(est))
        fotos = {}
        for _ in range(400):
            if c.js('reg.fin'): break
            b = c.js('__sumi.motor.boca')
            if b == 'boca_apertura_mediana' and not fotos: c.shot(str(CAP / 'dialogo.png')); fotos[b] = 1
            time.sleep(.03)
        r = c.js('({n:reg.n,mal:reg.mal,bocas:[...reg.bocas],fin:reg.fin,boca:__sumi.motor.boca})')
        ok('en el lienzo real la nariz no cambia ni un píxel respecto de la cabeza', r['n'] > 60 and r['mal'] == 0, r); ok('al terminar vuelve a la boca cerrada y el botón se libera', r['fin'] and r['boca'] == 'boca_cerrada_amable' and c.js(ap) == 'false' and len(r['bocas']) == 4)
        clic('#dialogo'); time.sleep(.9); clic('#pausa'); a = c.js('JSON.stringify(__sumi.motor.pose())'); time.sleep(.6); ok('Pausar también congela el diálogo', a == c.js('JSON.stringify(__sumi.motor.pose())') and c.js(ap) == 'true')
        clic('#pausa'); clic('#dialogo'); ok('un segundo toque lo detiene con la boca cerrada', c.js(ap) == 'false' and c.js('__sumi.motor.boca') == 'boca_cerrada_amable')
        clic('[data-estado=descanso]'); time.sleep(.5); clic('#dialogo'); time.sleep(.6); ok('desde Descanso abre los ojos y pasa a Reposo', c.js('__sumi.motor.id==="reposo"&&__sumi.motor.ojos!=="ojos_cerrados"'))
        clic('[data-estado=contento]'); time.sleep(.5); ok('cambiar de estado corta el diálogo', c.js('!__sumi.motor.habla&&__sumi.motor.boca==="boca_v03_abierta"'))
        clic('#reducir'); clic('#dialogo'); q = set(); b = set()
        for _ in range(25): p = c.js('__sumi.motor.pose()'); q.add((p['torso'], p['cabeza'], p['giro'], p['cola'], p['ojos'])); b.add(p['boca']); time.sleep(.06)
        ok('con movimiento reducido solo se mueve la boca', len(q) == 1 and len(b) > 1, [len(q), len(b)])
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
