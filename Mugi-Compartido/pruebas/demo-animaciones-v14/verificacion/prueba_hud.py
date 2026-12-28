"""HUD superior: ningún elemento se pisa ni se sale, en escritorio y móvil, en combate y al juntar tinta."""
import time
from comun import *
MEDIR='''(()=>{const st=document.querySelector('#stage').getBoundingClientRect(),k=st.width/960,R=[];
const add=(n,r)=>R.push({n,l:r.left,t:r.top,r:r.right,b:r.bottom});
for(const id of['boss','ink','hint','toast','dev-toggle']){const e=document.getElementById(id);if(e.offsetParent&&getComputedStyle(e).visibility==='visible')add(id,e.getBoundingClientRect())}
add('corazones',{left:st.left+16*k,top:st.top+18*k,right:st.left+114*k,bottom:st.top+44*k});
const choques=[],fuera=[],cortado=[];
for(let i=0;i<R.length;i++){const a=R[i];if(a.l<st.left-1||a.r>st.right+1||a.t<st.top-1||a.b>st.bottom+1)fuera.push(a.n);
 const e=document.getElementById(a.n);if(e&&e.scrollWidth>e.clientWidth+1)cortado.push(a.n);
 for(let j=i+1;j<R.length;j++){const b=R[j];if(a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b)choques.push(a.n+'/'+b.n)}}
const box=__mugi.SPR.bodyBox(),mu=__mugi.S.mugi,cab=st.top+(mu.y+box.top)*k,ml=st.left+(mu.x-__mugi.S.camX+box.left)*k,mr=st.left+(mu.x-__mugi.S.camX+box.right)*k;
const tapa=R.filter(a=>a.n!=='corazones'&&a.b>cab&&a.l<mr&&a.r>ml).map(a=>a.n);
return{vistos:R.map(a=>a.n),choques,fuera,cortado,tapaMugi:tapa}})()'''
AVISO='''(()=>{const t=document.querySelector('#toast');t.textContent='Sumi: ¡Esa pincelada salió increíble!';t.hidden=false})()'''
def bien(m,*debe): return not(m['choques'] or m['fuera'] or m['cortado'] or m['tapaMugi']) and all(x in m['vistos'] for x in debe)
def prueba():
    for n,w,h,mob,dpr in(('escritorio',1280,860,False,1),('escritorio-chico',900,640,False,1),('movil-horizontal',844,390,True,2),('movil-horizontal-chico',667,375,True,2),('movil-vertical',390,844,True,2),('movil-vertical-chico',360,640,True,2)):
        c.cmd('Emulation.setTouchEmulationEnabled',enabled=mob); load(w=w,h=h,mob=mob,dpr=dpr)
        c.js('__mugi.jumpTo("combat")'); time.sleep(.8); c.js('__mugi.S.monster.cd=99;__mugi.S.monster.hp=50'); 
        angosto=w<=640; ayuda=() if angosto else ('hint',) # en angosto el aviso reemplaza a la ayuda
        time.sleep(.1); m=c.js(MEDIR); c.shot(O+f'hud-{n}-ayuda.png'); ok(n+': combate con ayuda',bien(m,'boss','hint','dev-toggle'),m)
        c.js(AVISO); time.sleep(.15)
        m=c.js(MEDIR); c.shot(O+f'hud-{n}-combate.png'); ok(n+': combate con ayuda y aviso',bien(m,'boss',*ayuda,'toast','dev-toggle'),m)
        v=c.js('(()=>{const a=document.querySelector("#boss-hp").getBoundingClientRect().width,b=document.querySelector("#boss .bar").getBoundingClientRect().width;return a/b})()'); ok(n+': la barra muestra 50%',abs(v-.5)<.02,v)
        c.js('__mugi.S.monster.hp=1;__mugi.startAttack("attack_standard_a",null,70,true,null,true)'); wait('__mugi.S.scene==="collect"'); c.js(AVISO); time.sleep(.2)
        m=c.js(MEDIR); c.shot(O+f'hud-{n}-tinta.png'); ok(n+': contador de tinta con ayuda y aviso',bien(m,'ink',*ayuda,'toast','dev-toggle') and 'boss' not in m['vistos'],m)
    # la ulti oculta el HUD y después vuelve
    c.cmd('Emulation.setTouchEmulationEnabled',enabled=False); load(); c.js('__mugi.jumpTo("combat")'); time.sleep(.8); c.js('__mugi.S.monster.cd=99'); hit('auto',95); wait('__mugi.cinematic.t>1')
    a=c.js('getComputedStyle(document.querySelector("#boss")).visibility'); measure(); b=c.js('getComputedStyle(document.querySelector("#boss")).visibility'); ok('la ulti oculta el HUD y después vuelve',[a,b]==['hidden','visible'],[a,b])
    c.js('__mugi.jumpTo("prologue")'); time.sleep(.3); ok('el prólogo no arrastra la barra del combate',c.js('document.querySelector("#boss").hidden&&document.querySelector("#ink").hidden'))
    sin_vectorial(); sin_errores()
correr('prueba_hud',prueba)
