"""Lo que comparten las pruebas: servidor propio en un puerto libre, Chrome, atajos y registro de resultados."""
import functools,json,pathlib,sys,threading,time
AQUI=pathlib.Path(__file__).resolve().parent; DEMO=AQUI.parent
sys.path[:0]=[str(AQUI),str(DEMO)]
sys.stdout.reconfigure(encoding='utf-8')
import servidor
from cdp import Chrome
class Manejador(servidor.Manejador):
    demora=0 # segundos que tarda cada spritesheet (para simular una conexión lenta)
    def do_GET(s):
        if s.demora and 'spritesheet' in s.path: time.sleep(s.demora)
        super().do_GET()
    def log_message(s,*a): pass
class Servidor(servidor.Servidor):
    def handle_error(s,*a): pass # Chrome corta descargas al cambiar de página
srv=Servidor(('127.0.0.1',0),functools.partial(Manejador,directory=str(DEMO)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_address[1]}/'
O=str(AQUI/'capturas')+'/'; pathlib.Path(O).mkdir(exist_ok=True)
c=Chrome(); res=[]
LISTO='!!(window.__mugi&&__mugi.S&&document.querySelector("#loading").hidden)'
def ok(n,v,x=''): res.append((n,bool(v),x)); print('OK ' if v else 'FALLA',n,x,flush=True)
def key(code,k,down): c.cmd('Input.dispatchKeyEvent',type='keyDown' if down else 'keyUp',code=code,key=k)
def tap(code,k): key(code,k,True); time.sleep(.05); key(code,k,False)
def wait(e,t=15):
    a=time.time()
    while time.time()-a<t:
        if c.js(e): return True
        time.sleep(.03)
    return False
def click(sel):
    x,y=c.js(f'(()=>{{const r=document.querySelector("{sel}").getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}})()')
    for t in('mousePressed','mouseReleased'): c.cmd('Input.dispatchMouseEvent',type=t,x=x,y=y,button='left',clickCount=1)
HOOK='''(()=>{const o=CanvasRenderingContext2D.prototype.drawImage;window.VEC=[];const oc=MUGI_ART.character;MUGI_ART.character=function(x,a,b,p,w){if(w==='mugi')VEC.push(__mugi.S.scene);return oc.apply(this,arguments)};const oh=MUGI_ART.mugiHook;MUGI_ART.mugiHook=function(){const r=oh.apply(this,arguments);if(!r)VEC.push('gancho '+__mugi.S.scene);return r};window.L={sizes:{},neg:0,maxFoot:0,clips:{},f:[]};
CanvasRenderingContext2D.prototype.drawImage=function(i,...a){const m=/art\\/mugi\\/(\\w+)\\/spritesheet/.exec(i.src||'');if(m&&a.length==8&&a[2]>300){const t=this.getTransform();if(t.a<0||a[6]<0)L.neg++;const k=this.canvas.width+':'+a[6]+'x'+a[7];(L.sizes[k]=L.sizes[k]||new Set()).add(m[1])}return o.call(this,i,...a)};
window.hist=[];(function f(n){const g=__mugi,s=g.S;if(s){hist.push({n,sc:s.scene,x:s.mugi.x,y:s.mugi.y,gr:s.mugi.ground,clip:g.anim.clip,fr:g.anim.frame,ph:g.jumpAnim.phase,hp:s.monster&&s.monster.hp,p:s.projectiles.length,cin:g.cinematic.active,ct:g.cinematic.t,shots:g.MA.dev.totalShots,hits:s.hits,fx:g.spellFX.bursts.length});if(hist.length>4000)hist.shift()}requestAnimationFrame(f)})(0)})()'''
def load(pagina='',w=1280,h=860,mob=False,dpr=1):
    c.cmd('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=dpr,mobile=mob)
    c.cmd('Page.navigate',url=URL+pagina); time.sleep(.5); wait(LISTO); c.js(HOOK); time.sleep(.3)
def hit(kind,score):  # dispara y mide
    c.js('hist.length=0'); c.js(f'window.t0=performance.now();__mugi.startAttack("{kind}",null,{score},true,null,true)')
def measure():
    wait('!__mugi.S.attack&&!__mugi.S.projectiles.length&&!__mugi.cinematic.active&&!__mugi.MA.action'); time.sleep(.2)
    return c.js('''(()=>{const a=hist[0],z=hist.at(-1),i=hist.findIndex(h=>h.hits>a.hits),s=hist.findIndex(h=>h.shots>a.shots);return{shots:z.shots-a.shots,hits:z.hits-a.hits,dmg:a.hp-z.hp,impact:i<0?null:(hist[i].n-t0)/1000,flight:i<0?null:(hist[i].n-hist[s].n)/1000,maxP:Math.max(...hist.map(h=>h.p)),cin:Math.max(...hist.map(h=>h.ct)),clips:[...new Set(hist.map(h=>h.clip))]}})()''')

def sin_vectorial(): v=c.js('VEC'); ok('nunca se dibuja el Mugi vectorial de respaldo',not v,v[:5])
def sin_errores():
    pr=[p for p in c.problems() if 'favicon' not in p]; ok('sin errores ni recursos faltantes',not pr,pr[:5])
def correr(nombre,f):
    try: f()
    except Exception as e: ok('la prueba terminó',False,repr(e)[:600])
    finally: c.close()
    (AQUI/'resultados').mkdir(exist_ok=True)
    json.dump([{'prueba':n,'pasa':v,'detalle':x} for n,v,x in res],open(AQUI/'resultados'/(nombre+'.json'),'w',encoding='utf8'),default=str,ensure_ascii=False,indent=1)
    print(sum(r[1] for r in res),'/',len(res)); sys.exit(0 if all(r[1] for r in res) else 1)
