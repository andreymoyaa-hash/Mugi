"""Carga de Mugi: lenta, fallida y reintentada. El juego no debe empezar sin sus dibujos ni mostrar otro Mugi."""
import time
import comun
from comun import *
def abrir(): c.cmd('Page.navigate',url=URL); time.sleep(.5); wait('!!window.__mugi')
ESTADO='({cargando:!document.querySelector("#loading").hidden,texto:document.querySelector("#loading-text").textContent,boton:!document.querySelector("#loading-retry").hidden,empezo:!!__mugi.S,titulo:document.querySelector("#title").inert})'
def prueba():
    c.cmd('Emulation.setDeviceMetricsOverride',width=1280,height=860,deviceScaleFactor=1,mobile=False)
    c.cmd('Network.setCacheDisabled',cacheDisabled=True)
    # Chrome pide de a 6 archivos: con 5 s cada uno, la carga total pasa los 8 s del aviso; es más lento que el viejo límite de 5 s, que dejaba empezar con el Mugi vectorial
    comun.Manejador.demora=5; t=time.time(); abrir(); time.sleep(1); e=c.js(ESTADO); c.shot(O+'carga-1-cargando.png')
    ok('mientras carga: aviso y nada para tocar',e['cargando'] and not e['empezo'] and e['titulo'] and not e['boton'],e)
    tap('KeyE','e'); tap('Enter','Enter'); tap('F2','F2'); time.sleep(.4); tap('F2','F2')
    time.sleep(max(0,6.5-(time.time()-t))); e=c.js(ESTADO); ok('a los 6,5 s sigue esperando, sin empezar',e['cargando'] and not e['empezo'],e)
    ok('a los 8 s ofrece reintentar',wait('!document.querySelector("#loading-retry").hidden',4)); c.shot(O+'carga-2-lenta.png')
    ok('al llegar los dibujos empieza sola',wait(LISTO,15),round(time.time()-t,1)); ok('el título queda habilitado',not c.js(ESTADO)['titulo'])
    comun.Manejador.demora=0; pr=[p for p in c.problems() if 'favicon' not in p]; ok('carga lenta: sin errores',not pr,pr[:5])
    # falla real de un archivo, y después se recupera sin recargar la página
    for nombre,patron in(('un spritesheet','*walk_left/spritesheet.png*'),('la imagen de la ulti','*left-brush-stable.png*')):
        c.cmd('Network.setBlockedURLs',urls=[patron]); abrir(); ok('si falla '+nombre+': avisa y ofrece reintentar',wait('!document.querySelector("#loading-retry").hidden',5)); e=c.js(ESTADO); c.shot(O+'carga-3-fallo.png')
        ok('si falla '+nombre+': no empieza',e['cargando'] and not e['empezo'] and 'No se pudieron' in e['texto'],e)
        click('#loading-retry'); time.sleep(1); ok('si vuelve a fallar: sigue avisando',c.js(ESTADO)['boton'] and not c.js(ESTADO)['empezo'])
        c.cmd('Network.setBlockedURLs',urls=[]); click('#loading-retry'); ok('al reintentar con el archivo disponible: empieza',wait(LISTO,8))
    # ya recuperado, se juega normal
    c.js(HOOK); c.js('__mugi.jumpTo("combat")'); time.sleep(.8); c.js('__mugi.S.monster.cd=99'); hit('auto',95); m=measure(); ok('después de reintentar, la ulti funciona',m['hits']==1 and m['dmg']==50,m)
    sin_vectorial()
correr('prueba_carga',prueba)
