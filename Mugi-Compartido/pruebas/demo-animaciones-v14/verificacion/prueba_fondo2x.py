"""El fondo de 3792 x 1024 ocupa el mismo lugar que el de 1896 x 512 y sus objetos caen donde estaban."""
import base64,pathlib,time
from comun import *
# sectores de referencia, en px de la imagen anterior: x, y, ancho, alto
SECTORES={'banca':(500,345,120,62),'columna central':(1045,300,40,110),'flores y macetero':(1145,285,125,118),'columna derecha':(1460,300,45,110),'pie de la escalera':(1530,340,90,60),'escalones':(1580,300,220,95),'borde del descanso':(1680,280,200,30),'torniquetes':(1684,245,210,58),'borde del andén':(900,415,500,30),'cartel de salida':(1735,95,105,50)}
def prueba():
    load(w=1280,h=900)
    g=c.js('''(()=>{const f=MugiFondos.FONDOS.prueba,d=[];f.draw({save(){},restore(){},drawImage:(i,...a)=>d.push([i.src.split('/').pop(),i.naturalWidth,i.naturalHeight,...a])},0);return{d:d[0],gate:[f.gateX,f.gateY],monstruo:f.monsterX,cam:f.combatCam,rampa:f.ramp,solidos:f.solids.map(s=>[s.x,s.w,s.h])}})()''')
    K=2500/1896; esp=[0,440-412*K,2500,512*K]
    ok('usa la imagen de 3792 x 1024',g['d'][:3]==['asagao-prueba-2x.jpg',3792,1024],g['d'][:3])
    ok('mismo tamaño y lugar en el mundo que el anterior',all(abs(a-b)<1e-6 for a,b in zip(g['d'][3:],esp)),g['d'][3:])
    ok('puerta, monstruo, cámara, rampa y colisiones sin cambios',abs(g['gate'][1]-(440+(298-412)*K))<1e-6 and g['gate'][0]==2352 and g['monstruo']==2320 and g['cam']==1528 and g['rampa']=={'x0':2035,'x1':2205} and g['solidos']==[[670,137,45],[1190,74,84]],g)
    # busca cuánto se corrió cada sector (bordes, no colores), con paso de medio píxel de la imagen anterior
    r=c.js('''(async(R)=>{const L=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s}),W=3792,H=1024;
    const lum=async s=>{const i=await L(s),e=document.createElement('canvas');e.width=W;e.height=H;const x=e.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.filter='blur(1.5px)';x.drawImage(i,0,0,W,H);const d=x.getImageData(0,0,W,H).data,g=new Float32Array(W*H);for(let k=0;k<g.length;k++)g[k]=d[4*k]*.3+d[4*k+1]*.6+d[4*k+2]*.1;const b=new Float32Array(W*H);for(let y=1;y<H-1;y++)for(let q=1;q<W-1;q++){const k=y*W+q;b[k]=Math.abs(g[k+1]-g[k-1])+Math.abs(g[k+W]-g[k-W])}return b};
    const A=await lum('art/fondos/asagao-prueba.jpg'),B=await lum('art/fondos/asagao-prueba-2x.jpg'),out={};
    for(const[n,[x,y,w,h]]of Object.entries(R)){let best=[-2];for(let dy=-16;dy<=16;dy++)for(let dx=-16;dx<=16;dx++){let sa=0,sb=0,aa=0,bb=0,ab=0,m=0;for(let j=2*y;j<2*(y+h);j+=2)for(let i=2*x;i<2*(x+w);i+=2){const q=i+dx,t=j+dy;if(q<0||t<0||q>=W||t>=H)continue;const a=A[j*W+i],b=B[t*W+q];m++;sa+=a;sb+=b;aa+=a*a;bb+=b*b;ab+=a*b}const cc=(ab-sa*sb/m)/Math.sqrt((aa-sa*sa/m)*(bb-sb*sb/m));if(cc>best[0])best=[cc,dx,dy]}out[n]={parecido:+best[0].toFixed(2),dx:+(best[1]*2500/3792).toFixed(1),dy:+(best[2]*2500/3792).toFixed(1)}}return out})('''+__import__('json').dumps(SECTORES)+')')
    for n,v in r.items(): ok(n+': en su lugar (corrimiento en px del mundo)',abs(v['dx'])<=2 and abs(v['dy'])<=2 and v['parecido']>.4,v)
    # vistas para mirar: mismo cuadro con cada imagen
    im={}
    for cp,cam in(('explore',None),('combat',None),('gate',None)):
        c.js(f'__mugi.jumpTo("{cp}")'); time.sleep(1.2); 
        if cp=='gate': adv=[tap('Enter','Enter') or time.sleep(.2) for _ in range(6)]; key('ArrowRight','ArrowRight',True); time.sleep(3); key('ArrowRight','ArrowRight',False); time.sleep(.3)
        for v,t in(('0','suavizado'),('1','nitido')): click(f"[data-nitido='{v}']"); time.sleep(.15); c.shot(O+f'fondo2x-{cp}-{t}.png')
    pr=[p for p in c.problems() if 'favicon' not in p]; ok('sin errores',not pr,pr[:5])
correr('prueba_fondo2x',prueba)
