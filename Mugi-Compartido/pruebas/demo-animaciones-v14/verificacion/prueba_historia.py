"""Escritura con mouse, final de la historia, escalera, fondos, ataques.html y móvil."""
import time
from comun import *
def prueba():
    load()
    # escritura real con el mouse
    def write(noise=0):
        tap('KeyE','e'); time.sleep(.3)
        st=c.js('''(()=>{const r=document.querySelector('#pad').getBoundingClientRect(),k=Math.min(r.width,r.height)/109;return MUGI_KANA["あ"].strokes.map(d=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const n=p.getTotalLength();return Array.from({length:26},(_,i)=>{const q=p.getPointAtLength(n*i/25);return[r.x+q.x*k,r.y+q.y*k]})})})()''')
        for i,s in enumerate(st):
            s=[(x+noise*((j*7+i*5)%5-2),y+noise*((j*3+i)%5-2)) for j,(x,y) in enumerate(s)]
            for j,(x,y) in enumerate(s): c.cmd('Input.dispatchMouseEvent',type='mousePressed' if j==0 else 'mouseMoved',x=x,y=y,button='left',buttons=1,clickCount=1)
            c.cmd('Input.dispatchMouseEvent',type='mouseReleased',x=s[-1][0],y=s[-1][1],button='left',clickCount=1)
        r=c.js('(()=>{const r=__mugi.recognize();return[r.ok,r.score]})()'); return r
    c.js('__mugi.jumpTo("combat")'); time.sleep(1); c.js('__mugi.S.monster.cd=99;hist.length=0;window.t0=performance.now()')
    r=write(); c.shot(O+'14-escritura.png'); click('#w-cast'); wait('__mugi.S.attack'); m=measure(); ok('escritura con mouse >90 lanza ulti',r[1]>90 and m['shots']==1 and m['dmg']==50,[r,m['dmg']])
    c.js('hist.length=0'); r=write(5); click('#w-cast'); wait('__mugi.S.attack',3); m=measure(); ok('escritura con mouse irregular ≤90 lanza estándar',r[1]<=90 and m['shots']==1 and m['dmg']==34,[r,m['dmg'],m['clips']])
    # final de la historia
    hit('auto',95); ok('monstruo vencido, tinta en el andén',wait('__mugi.S.scene==="collect"&&__mugi.S.drops.length&&__mugi.S.drops.every(d=>d.settled||d.got)',15)); c.shot(O+'15-tinta.png')
    def adv(cond,t=30):
        a=time.time()
        while time.time()-a<t:
            if c.js(cond): return True
            if not c.js('document.querySelector("#dialog").hidden'): tap('Enter','Enter')
            time.sleep(.15)
        return False
    adv('document.querySelector("#dialog").hidden')
    a=time.time()
    while c.js('__mugi.S.scene==="collect"') and time.time()-a<25:
        tgt=c.js('(()=>{const d=__mugi.S.drops.find(d=>!d.got);return d?d.x-__mugi.S.mugi.x:0})()'); k='ArrowRight' if tgt>0 else 'ArrowLeft'; key(k,k,True); time.sleep(.12); key(k,k,False); adv('document.querySelector("#dialog").hidden',2)
    ok('recolectó 6/6 de tinta',c.js('__mugi.S.ink')==6,c.js('__mugi.S.scene'))
    ok('foto restaurada y puerta presente',adv('__mugi.S.scene==="gate"',40) and c.js('__mugi.S.gate==="present"&&__mugi.S.photoC===1'))
    # escalera
    adv('document.querySelector("#dialog").hidden',5); c.js('hist.length=0'); key('ArrowRight','ArrowRight',True); wait('__mugi.S.mugi.x>2110',10); tap('Space',' '); key('ArrowRight','ArrowRight',False); time.sleep(.3); c.shot(O+'16-salto-escalera.png'); time.sleep(.8)
    y=c.js('[__mugi.S.mugi.x,__mugi.S.mugi.y,__mugi.S.mugi.ground,__mugi.anim.clip]'); ok('salta y aterriza en la escalera',y[2] and y[1]<430 and 2035<y[0]<2205,y); c.shot(O+'17-escalera.png')
    c.js('hist.length=0'); key('ArrowLeft','ArrowLeft',True); time.sleep(.5); key('ArrowLeft','ArrowLeft',False); q=c.js('[hist.every(h=>h.gr),[...new Set(hist.map(h=>h.clip))]]'); ok('baja la escalera sin despegarse',q[0] and 'walk_left' in q[1],q)
    key('ArrowRight','ArrowRight',True); time.sleep(1.8); key('ArrowRight','ArrowRight',False); tap('KeyE','e'); time.sleep(.5); c.shot(O+'18-puerta.png'); ok('pasa la IC Card y sale',wait('__mugi.S.scene==="end"',12)); c.shot(O+'19-final.png')
    z=c.js('[Object.fromEntries(Object.entries(L.sizes).map(([k,v])=>[k,[...v]])),L.neg]'); ok('mismo tamaño dibujado en todos los clips y ningún reflejo',len(z[0])==1 and z[1]==0,z)
    # fondo anterior
    c.js('document.querySelector("[data-fondo=anterior]").click();__mugi.jumpTo("combat")'); time.sleep(1.2); c.js('__mugi.S.monster.cd=99'); hit('auto',95); m=measure(); c.shot(O+'20-fondo-anterior.png'); ok('selector: fondo anterior funciona con ulti',c.js('__mugi.LAY.label')=='Anterior' and m['hits']==1)
    c.js('document.querySelector("[data-fondo=prueba]").click()')
    # ataques.html
    load('ataques.html'); time.sleep(1); click('#attack-special'); wait('__mugi.cinematic.active',3); m=wait('__mugi.S.hits===1',6); ok('ataques.html: ulti',m); c.shot(O+'21-pagina-ataques.png')
    # móvil
    for n,w,h in(('22-movil-horizontal',844,390),('23-movil-vertical',390,844)):
        c.cmd('Emulation.setTouchEmulationEnabled',enabled=True); load(w=w,h=h,mob=True,dpr=2); c.js('__mugi.jumpTo("combat")'); time.sleep(1.2); c.shot(O+n+'.png')
        x,y=c.js('(()=>{const r=document.querySelector("[data-key=left]").getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()'); c.js('hist.length=0'); c.cmd('Input.dispatchTouchEvent',type='touchStart',touchPoints=[{'x':x,'y':y}]); time.sleep(.4); c.cmd('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
        g=c.js('[hist.some(h=>h.clip==="walk_left"),document.documentElement.scrollWidth<=innerWidth,(()=>{const r=document.querySelector("#game").getBoundingClientRect();return r.width/r.height})()]'); hit('auto',95); time.sleep(1.6); c.shot(O+n+'-ulti.png'); m=measure(); ok(n+' táctil y ulti',g[0] and g[1] and abs(g[2]-16/9)<.02 and m['hits']==1,[g,m['impact']])
    sin_vectorial(); sin_errores()
correr('prueba_historia',prueba)
