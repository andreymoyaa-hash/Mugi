"""Prueba la demo en un Chrome sin ventana. Requiere el servidor en 8122. No reemplaza mirar la caminata."""
import base64, json, pathlib, sys, time
AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(RAIZ / 'sumi-animado-v03/verificacion'))
from cdp import Chrome
CAP = AQUI.parent / 'capturas'
ORIG = (RAIZ / 'demo-animaciones-v14/js/sprites.js').read_text('utf-8')
c = Chrome(); r = {}
try:
    c.cmd('Emulation.setDeviceMetricsOverride', width=1280, height=900, deviceScaleFactor=1, mobile=False)
    c.cmd('Page.navigate', url='http://127.0.0.1:8122/')
    for _ in range(40):
        time.sleep(.25)
        if c.js('!!self.demo'): break
    a = c.js('demo.m.x'); time.sleep(2); r['avance_real_px_por_s'] = round((c.js('demo.m.x') - a) / 2, 1)
    r['guias_apagadas_al_inicio'] = c.js('!anclas.checked&&!suelo.checked')
    # Reproduccion real, a velocidad normal y lenta: orden de cuadros, avance y distancia dibujada
    for v in (1, .25):
        r[f'en_vivo_{v}x'] = c.js('''(async()=>{const d=demo;document.querySelector('[data-v="%s"]').click();const l=[];const t0=performance.now();
          while(performance.now()-t0<%d){await new Promise(requestAnimationFrame);l.push([d.m.x,d.m.anim.frame,d.s.anim.frame,d.m.x-d.s.x])}
          let salto=0,atras=0,vueltas=0,dist=new Set(),igual=true;for(let i=1;i<l.length;i++){const f=(l[i][1]-l[i-1][1]+12)%%12;if(f>1)salto++;if(l[i][1]<l[i-1][1])vueltas++;if(l[i][0]<l[i-1][0])atras++;dist.add(Math.round(l[i][3]*1000)/1000);if(l[i][1]!==l[i][2])igual=false}
          return{muestras:l.length,cuadros_salteados:salto,retrocesos:atras,vueltas_de_ciclo:vueltas,distancias:[...dist],ciclos_sincronizados:igual}})()''' % (v, 3000 if v == 1 else 5000))
    c.js("document.querySelector('[data-v=\"1\"]').click();pausa.click()")
    # 1. Mugi: mismo resultado que el sprites.js original, pixel por pixel
    r['mugi_igual_al_sistema_original'] = c.js("""(async()=>{const h={};(new Function('self',%s))(h);const O=h.MugiSprites;O.CLIPS.splice(0,99,'walk','idle');await O.load();
      const f=(S)=>{const q=document.createElement('canvas');q.width=400;q.height=400;const g=q.getContext('2d',{willReadFrequently:true});g.setTransform(1.2,0,0,1.2,0,0);let t='';
      for(const id of ['walk','idle'])for(let i=0;i<12;i++){g.clearRect(0,0,400,400);S.draw(g,id,i,160,300,1);t+=Array.from(g.getImageData(0,0,400,400).data).reduce((a,b)=>(a*31+b)|0,7)+','}return t};return f(O)===f(demo.mugiSpr)})()""" % json.dumps(ORIG))
    # 2. Modo manual: Mugi camina 3 s y se detiene; Sumi llega sin pasarse ni vibrar
    r['manual'] = c.js("""(()=>{const d=demo;d.modo('manual');d.est.pausa=true;d.est.derecha=true;const dt=1/60;let minD=1e9,maxD=0,maxV=0;
      for(let i=0;i<180;i++){d.actualizar(dt);minD=Math.min(minD,d.m.x-d.s.x);maxD=Math.max(maxD,d.m.x-d.s.x);maxV=Math.max(maxV,d.s.v)}
      d.est.derecha=false;let t=0,ret=0,p=d.s.x;while(d.s.camina&&t<600){d.actualizar(dt);if(d.s.x<p)ret++;p=d.s.x;t++}
      let mov=0;for(let i=0;i<300;i++){d.actualizar(dt);if(d.s.x!==p||d.s.anim.frame!==0)mov++}
      const o={distanciaMin:minD,distanciaMax:maxD,velMaxSumi:maxV,seg_hasta_detenerse:t/60,retrocesos:ret,movimientos_ya_detenido:mov,distanciaFinal:d.m.x-d.s.x};d.modo('conjunta');return o})()""")
    def foto(n, js):
        c.js(js + ';demo.dibujar()'); time.sleep(.25); c.shot(str(CAP / f'{n}.png'))
    foto('1-conjunta', "demo.modo('conjunta');demo.m.x=760;demo.s.x=620;cuadros.children[0].click()")
    foto('2-manual', "demo.modo('manual')")
    foto('3-comparacion', "demo.modo('comparacion');cuadros.children[7].click()")
    foto('4-inspeccion', "demo.modo('inspeccion')")
    foto('5-inspeccion-patas', "zona.value='patas';zona.onchange({target:zona})")
    foto('6-inspeccion-cabeza', "zona.value='cabeza';zona.onchange({target:zona})")
    foto('7-guias', "demo.modo('conjunta');demo.m.x=1500;demo.s.x=1360;anclas.click();suelo.click()")
    c.js('anclas.click();suelo.click()')
    # 4. Controles
    r['controles'] = c.js("""(()=>{const o={},A=()=>demo.m.anim.frame+'/'+demo.s.anim.frame;cuadros.children[4].click();o.cuadro5=A();mas.click();o.sig=A();menos.click();menos.click();o.ant=A();
      desfase.click();o.desfase=A();sincronizar.click();o.sincronizado=A();return o})()""")
    c.cmd('Emulation.setDeviceMetricsOverride', width=390, height=844, deviceScaleFactor=2, mobile=True)
    time.sleep(.4); c.js("demo.modo('manual')"); time.sleep(.3); c.shot(str(CAP / '8-celular.png'))
    r['ancho_celular'] = c.js('document.documentElement.scrollWidth')
    r['errores'] = c.problems()
finally:
    c.close()
(AQUI / 'resultados.json').write_text(json.dumps(r, indent=1, ensure_ascii=False), 'utf-8')
print(json.dumps(r, indent=1, ensure_ascii=False))
