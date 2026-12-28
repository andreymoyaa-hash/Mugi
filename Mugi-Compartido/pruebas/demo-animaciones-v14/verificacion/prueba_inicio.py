"""Inicio de la historia con teclado: prólogo, estación, descubrimiento, lección y combate."""
import time
from comun import *
def prueba():
    load(); c.js('window.E=new Set();(function f(){E.add(__mugi.S.scene);requestAnimationFrame(f)})()'); click('#start')
    a=time.time(); right=False; foto=False
    while time.time()-a<50:
        s=c.js('({sc:__mugi.S.scene,d:!document.querySelector("#dialog").hidden,x:__mugi.S.mugi.x,g:__mugi.S.mugi.ground,clip:__mugi.anim.clip})')
        if s['sc']=='lesson': break
        if s['sc']=='prologue' and not foto: c.shot(O+'inicio-prologo.png'); foto=True
        if s['d']: tap('Enter','Enter'); time.sleep(.1)
        elif s['sc']=='explore':
            if not right: key('ArrowRight','ArrowRight',True); right=True
            if s['g'] and(560<s['x']<650 or 1080<s['x']<1170): tap('Space',' ')
        elif right: key('ArrowRight','ArrowRight',False); right=False
        time.sleep(.03)
    key('ArrowRight','ArrowRight',False); time.sleep(.3); click('#lesson-go'); time.sleep(1)
    e=c.js('[...E]'); ok('recorre prólogo, estación, descubrimiento, lección y combate',all(x in e for x in('prologue','explore','discover','lesson','combat')) and c.js('__mugi.S.scene')=='combat',e)
    sin_vectorial(); sin_errores()
correr('prueba_inicio',prueba)
