"""Caminar, saltar, ataques, ulti, pausa, omisión, reinicio y movimiento reducido."""
import time
from comun import *
def prueba():
    load()
    # movimiento con teclado real
    c.js('__mugi.jumpTo("explore")'); time.sleep(.4); c.js('hist.length=0')
    key('ArrowRight','ArrowRight',True); time.sleep(.6); key('ArrowRight','ArrowRight',False); time.sleep(.3)
    key('ArrowLeft','ArrowLeft',True); time.sleep(.3); key('ArrowLeft','ArrowLeft',False); time.sleep(.4)
    s=c.js('[...new Set(hist.map(h=>h.clip))]'); ok('caminar y reposo en ambos sentidos',set(s)=={'idle','walk','walk_left','idle_left'},s)
    ok('pies en el andén al caminar',c.js('hist.every(h=>h.y===440)'))
    for d,k in(('derecha','ArrowRight'),('izquierda','ArrowLeft')):
        key(k,k,True);time.sleep(.05);key(k,k,False);c.js('hist.length=0');tap('Space',' ');time.sleep(1)
        p=c.js('[...new Set(hist.map(h=>h.ph))]'); q=c.js('[...new Set(hist.filter(h=>!h.gr).map(h=>h.clip))]'); ok('salto '+d,all(x in p for x in('takeoff','rise','apex','fall','land')) and len(q)==1 and c.js('hist.at(-1).y===440'),[p,q])
    # ataques simulados
    c.js('__mugi.jumpTo("combat")'); time.sleep(1.2); c.js('__mugi.S.monster.cd=99')
    for n,(k,sc) in enumerate((('attack_standard_a',70),('attack_standard_b',70))):
        hit(k,sc); wait('__mugi.S.projectiles.length>0'); time.sleep(.12); c.shot(O+f'0{7+n}-{k}.png'); m=measure(); ok(k,m['shots']==1 and m['hits']==1 and m['dmg']==34 and m['maxP']==1 and m['cin']==0,m)
    c.js('__mugi.jumpTo("combat")'); time.sleep(1.2); c.js('__mugi.S.monster.cd=99')
    hit('auto',90); m=measure(); ok('90% sigue siendo estándar',m['cin']==0 and m['dmg']==34,m)
    c.js('__mugi.jumpTo("combat")'); time.sleep(1.2); c.js('__mugi.S.monster.cd=99')
    hit('auto',91); m=measure(); ok('91% lanza la ulti; impacto < 3 s aprox.',m['shots']==1 and m['hits']==1 and m['dmg']==50 and m['maxP']==1 and m['impact']<3.05,m)
    ok('ulti: último cuadro cerca de 2,62 s y vuelo 0,21 s',2.5<m['cin']<=2.63 and .15<m['flight']<.29,[m['cin'],m['flight']])
    # capturas de la ulti
    c.js('__mugi.jumpTo("combat")'); time.sleep(1.2); c.js('__mugi.S.monster.cd=99;__mugi.MA.dev.speed=.25')
    hit('auto',95)
    for n,e in(('09-ulti-espiral','__mugi.cinematic.t>.7'),('10-ulti-escritura','__mugi.cinematic.t>1.75'),('11-ulti-salida','__mugi.cinematic.t>2.42'),('12-ulti-vuelo','__mugi.S.projectiles.length&&__mugi.S.projectiles[0].t>.1'),('13-ulti-impacto','__mugi.spellFX.bursts.length&&__mugi.spellFX.bursts[0].age>.06')):
        wait(e); c.js('__mugi.MA.dev.paused=true'); time.sleep(.15); c.shot(O+n+'.png'); c.js('__mugi.MA.dev.paused=false')
    m=measure(); ok('ulti pausada 5 veces: un disparo, un daño',m['shots']==1 and m['hits']==1 and m['dmg']==50); c.js('__mugi.MA.dev.speed=1')
    # pausa, omisión, reinicio
    c.js('__mugi.jumpTo("combat")'); time.sleep(1); c.js('__mugi.S.monster.cd=99'); hit('auto',95); time.sleep(.8); c.js('__mugi.MA.dev.paused=true'); time.sleep(.1); a=c.js('__mugi.cinematic.t'); time.sleep(.5); b=c.js('__mugi.cinematic.t'); ok('pausa congela la ulti',a==b and a>0,[a,b]); c.js('__mugi.MA.dev.paused=false')
    tap('Escape','Escape'); m=measure(); ok('Esc omite y conserva un disparo y un daño',m['shots']==1 and m['hits']==1 and m['cin']<2,m)
    c.js('__mugi.jumpTo("combat")'); time.sleep(1); c.js('__mugi.S.monster.cd=99'); hit('auto',95); time.sleep(.5); click('#cine-skip'); m=measure(); ok('botón Saltar cinemática',m['shots']==1 and m['hits']==1 and m['cin']<2,m)
    c.js('__mugi.jumpTo("combat")'); time.sleep(1); hit('auto',95); time.sleep(1); c.js('document.querySelector("#dev-reset").click()'); time.sleep(3.2)
    ok('reinicio durante la ulti: sin disparo ni daño colgado',c.js('__mugi.S.monster.hp===100&&__mugi.S.projectiles.length===0&&!__mugi.cinematic.active&&__mugi.spellFX.bursts.length===0&&__mugi.S.hits===0&&document.querySelector("#cine-skip").hidden'))
    # movimiento reducido
    c.cmd('Emulation.setEmulatedMedia',features=[{'name':'prefers-reduced-motion','value':'reduce'}]); c.js('__mugi.jumpTo("combat")'); time.sleep(1); c.js('__mugi.S.monster.cd=99'); hit('auto',95); wait('__mugi.spellFX.bursts.length>0'); d=c.js('[__mugi.spellFX.bursts[0]?.drops.length,__mugi.S.shake,__mugi.S.impactStop]'); m=measure(); ok('movimiento reducido',m['shots']==1 and m['hits']==1 and m['impact']<1.6 and d==[4,0,0],[d,m['impact']]); c.cmd('Emulation.setEmulatedMedia',features=[])
    z=c.js('[Object.fromEntries(Object.entries(L.sizes).map(([k,v])=>[k,[...v]])),L.neg]'); ok('mismo tamaño dibujado en todos los clips y ningún reflejo',len(z[0])==1 and z[1]==0,z)
    sin_vectorial(); sin_errores()
correr('prueba_ataques',prueba)
