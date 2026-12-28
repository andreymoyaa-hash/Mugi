"""Selector temporal Suavizado / Nítido: solo cambia el escalado del fondo. Guarda capturas a tamaño real y ampliadas."""
import base64,pathlib,time
from comun import *
ESPIA='''(()=>{window.D=null;const o=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){
const s=i.src||'';if(D&&this.canvas.id==='game'){const n=s.includes('asagao')?'fondo':s.includes('art/mugi/')?'mugi':'';if(n)D[n]=[this.imageSmoothingEnabled,this.filter,a.map(v=>+v.toFixed(4))]}return o.call(this,i,...a)}})()'''
FOTO='(()=>{const g=__mugi,m=g.S.mugi;window.D={};g.draw();const d=D;D=null;return{d,lay:JSON.stringify(g.LAY),cam:g.S.camX,mugi:[m.x,m.y],id:g.S.combatId,k:document.querySelector("#game").width/960}})()'
def prueba():
    for n,w,h,mob,dpr in(('escritorio',1280,900,False,1),('movil-vertical',390,844,True,2),('movil-horizontal',844,390,True,2)):
        c.cmd('Emulation.setTouchEmulationEnabled',enabled=mob); load(w=w,h=h,mob=mob,dpr=dpr); c.js(ESPIA)
        c.js('__mugi.jumpTo("combat")'); time.sleep(1); c.js('__mugi.MA.dev.paused=true;__mugi.S.shake=0'); time.sleep(.1)
        f={}
        for v,t in(('0','suavizado'),('1','nitido')):
            click(f"[data-nitido='{v}']"); time.sleep(.15); f[v]=c.js(FOTO); c.shot(O+f'nitidez-{n}-{t}.png')
        a,b=f['0'],f['1']
        ok(n+': Nítido apaga el suavizado del fondo, sin filtros',a['d']['fondo'][0] is True and b['d']['fondo'][0] is False and a['d']['fondo'][1]==b['d']['fondo'][1]=='none',{'escala en pantalla':round(a['d']['fondo'][2][2]/3792*a['k'],3)})
        ok(n+': mismo tamaño y lugar del fondo, cámara, distribución y partida',a['d']['fondo'][2]==b['d']['fondo'][2] and all(a[x]==b[x] for x in('lay','cam','mugi','id')),a['d']['fondo'][2])
        ok(n+': Mugi se dibuja igual',a['d']['mugi']==b['d']['mugi'] and a['d']['mugi'][0] is False,a['d']['mugi'])
        r=c.js('''(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),n=r('#nitidez'),C=['[data-key=left]','[data-key=right]','#btn-write','[data-key=jump]'].filter(q=>{const b=r(q);return b.left<n.right&&n.left<b.right&&b.top<n.bottom&&n.top<b.bottom});return[C,n.bottom<=innerHeight&&n.left>=0&&n.right<=innerWidth]})()''')
        ok(n+': el selector entra y no tapa los controles',r==[[],True],r)
        # ¿cambia el dibujo del fondo al mover la cámara? Se compara el mismo sector con la cámara en dos lugares
        q=c.js('''(()=>{const k=document.querySelector('#game').width/960,W=Math.round(960*k),H=Math.round(540*k),out={};
        for(const v of[false,true]){MugiFondos.setSharp(v);const im=[0,1,7,40].map(dx=>{const e=document.createElement('canvas');e.width=W;e.height=H;const x=e.getContext('2d',{willReadFrequently:true});x.setTransform(k,0,0,k,0,0);__mugi.LAY.draw(x,(Math.round(1400*k)+dx)/k,0,960,540,{});return[dx,x.getImageData(0,0,W,H).data]});
        let mx=0;for(const[dx,d]of im.slice(1))for(let y=0;y<H;y+=3)for(let x=0;x<W-dx;x+=3){const i=(y*W+x)*4,j=(y*W+x+dx)*4;mx=Math.max(mx,Math.abs(d[i]-im[0][1][j]))}out[v?'nitido':'suavizado']=mx}return out})()''')
        ok(n+': el fondo no parpadea al mover la cámara',q['nitido']<=8,{'diferencia máxima (0-255)':q}); c.js('MugiFondos.setSharp(true)')
    c.cmd('Page.reload'); time.sleep(.6); wait(LISTO); ok('recuerda la opción al recargar',c.js('MugiFondos.sharp&&document.querySelector("[data-nitido=\\"1\\"]").getAttribute("aria-pressed")==="true"'))
    pr=[p for p in c.problems() if 'favicon' not in p]; ok('sin errores',not pr,pr[:5])
    # comparación lado a lado: recorte sin ampliar y detalle x3
    I=[base64.b64encode(pathlib.Path(O+f'nitidez-escritorio-{t}.png').read_bytes()).decode() for t in('suavizado','nitido')]
    for nom,(x,y,w,h),z in(('nitidez-comparacion-tamano-real',(640,180,620,540),1),('nitidez-comparacion-ampliada',(200,220,210,180),3)):
        d=c.js(f'''(async()=>{{const I=await Promise.all({I!r}.map(b=>new Promise(r=>{{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+b}})));const e=document.createElement('canvas');e.width={w*z*2+10};e.height={h*z+30};const x=e.getContext('2d');x.fillStyle='#161F2B';x.fillRect(0,0,e.width,e.height);x.imageSmoothingEnabled=false;x.font='bold 18px sans-serif';x.fillStyle='#fff';I.forEach((i,n)=>{{const l=n*{w*z+10};x.fillText(['Suavizado','Nítido'][n],l+8,21);x.drawImage(i,{x},{y},{w},{h},l,30,{w*z},{h*z})}});return e.toDataURL().split(',')[1]}})()''')
        pathlib.Path(O+nom+'.png').write_bytes(base64.b64decode(d))
correr('prueba_nitidez',prueba)
