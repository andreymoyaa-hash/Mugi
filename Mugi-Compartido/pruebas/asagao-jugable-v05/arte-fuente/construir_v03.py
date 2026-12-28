"""Prepara art/v03 a partir de la entrega de Gemini (asagao_storyboard_01 y asagao_gemini_03). No toca los originales.
Uso: python -X utf8 arte-fuente/construir_v03.py"""
import sys, os, json, base64, time, threading, functools, http.server, shutil
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); PROY = os.path.dirname(os.path.dirname(RAIZ))
sys.path.insert(0, os.path.join(PROY, 'pruebas', 'demo-animaciones-v14', 'verificacion'))
from cdp import Chrome
SB = os.path.join(PROY, 'assets', 'propuestas', 'asagao_storyboard_01'); G3 = os.path.join(PROY, 'assets', 'propuestas', 'asagao_gemini_03')
SAL = os.path.join(RAIZ, 'art', 'v03'); os.makedirs(SAL, exist_ok=True)
COPIAS = {SB: ['compartidos/' + n for n in 'libreta_abierta_avion boceto_mugi_dormido lapiz_libreta maceta_asagao_rota_hi portada_interior_gastada esquina_doblada_hilos mapa_ruta_vacio maleta_mugi cartel_llegadas_vacio charco_reflejo_verde charco_seco telefono_repisa telefono_pequeno etiquetas_reverso_vacias foto_viaje_puente_rojo foto_viaje_callejon_faroles libreta_pequena visor_telefono reflejo_flor_expendedora luz_cerdas_07B'.split()]
    + ['escena_01_avion/capas/' + n for n in 'bandeja_avion_fondo cristal_ventana luz_ventana_libreta'.split()] + ['escena_09_a/capas/etiqueta_gastada_vacia', 'escena_14_sellos/capas/album_inclinado_reflejo']
    + ['escena_18_reverso/capas/' + n for n in 'album_en_banca_18 telefono_en_banca_18 mugi_sumi_cuatro_manos'.split()],
  G3: ['03_album/capas/' + n for n in 'tapa_cerrada_base cinta_sujecion pincel_removible pose_intermedia_apertura pagina_girando'.split()] + ['06_interfaz/capas/sello_asagao_' + n for n in ('cerrado', 'liberado', 'brillo')]
    + ['04_salida_ic/capas/' + n for n in 'modulo_lejano modulo_cercano aleta_lejana aleta_cercana senal_autorizado senal_cerrado'.split()]}
for base, ns in COPIAS.items():
    for n in ns: shutil.copy2(os.path.join(base, *n.split('/')) + '.png', os.path.join(SAL, n.split('/')[-1] + '.png'))
for q in ('mugi', 'sumi'):
    os.makedirs(os.path.join(SAL, q), exist_ok=True)
    d = os.path.join(G3, '05_retratos', q, 'capas')
    for n in os.listdir(d): shutil.copy2(os.path.join(d, n), os.path.join(SAL, q, n))
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(M, directory=PROY)); threading.Thread(target=srv.serve_forever, daemon=True).start()
c = Chrome(); c.cmd('Page.navigate', url='http://127.0.0.1:%d/assets/propuestas/asagao_storyboard_01/manifest.json' % srv.server_address[1]); time.sleep(1)
JS = r"""(async()=>{ const B='/assets/propuestas/asagao_storyboard_01/', O={}; const im=(s)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(s);i.src=B+s});
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 for(const [n,f] of [['avion','maestro_01_avion_cabina'],['vestibulo','maestro_02_vestibulo_llegadas'],['entrada','maestro_04_entrada_aeropuerto'],['perdidos','maestro_17_mostrador_perdidos'],['contraplano','maestro_18_contraplano_vias']]){const i=await im('fuentes/'+f+'.png'),c=cv(i.width,i.height);c.getContext('2d').drawImage(i,0,0);O[n+'.jpg']=c.toDataURL('image/jpeg',.94);
  if(n==='avion'){ // cielo sin ala: cada columna se completa con lo que hay arriba y abajo del ala
   const g=c.getContext('2d'),m=cv(c.width,c.height),k=m.getContext('2d');k.beginPath();for(const [x,y] of ALA)k.lineTo(x,y);k.fill();k.lineWidth=8;k.stroke();
   const d=g.getImageData(0,0,c.width,c.height),p=d.data,a=k.getImageData(0,0,c.width,c.height).data,W=c.width;
   for(let x=380;x<1115;x++){let y0=-1,y1=-1;for(let y=140;y<600;y++)if(a[(y*W+x)*4+3]>20){if(y0<0)y0=y;y1=y}if(y0<0)continue;y0-=2;y1=Math.min(y1+3,590);
    const abajo=y1>540?null:y1;for(let y=y0;y<=y1;y++){const t=(y-y0)/(y1-y0),A=(y0*W+x)*4;let Q;if(abajo)Q=[0,1,2].map(i=>p[(abajo*W+x)*4+i]);else Q=[118,104,140];const s=t*t*(3-2*t)+(((x*7+y*13)%11)-5)*.004;for(let i=0;i<3;i++)p[(y*W+x)*4+i]=p[A+i]+(Q[i]-p[A+i])*Math.max(0,Math.min(1,s))}}
   g.putImageData(d,0,0);const z=cv(740,460);z.getContext('2d').drawImage(c,380,140,740,460,0,0,740,460);O['avion_cielo.jpg']=z.toDataURL('image/jpeg',.94);}}
 { const i=await im('compartidos/maquina_expendedora_hi.png'),c=cv(i.width,i.height);c.getContext('2d').drawImage(i,0,0);O['maquina.png']=c.toDataURL(); }
 // tarjetas: se quita un resto de recorte en la esquina
 for(const [n,f] of [['tarjeta_sumi','tarjeta_sumi_menta'],['tarjeta_mugi','tarjeta_mugi_lila']]){const i=await im('compartidos/'+f+'.png'),c=cv(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data,W=c.width,H=c.height,vis=new Uint8Array(W*H);let mejor=[];
  for(let s=0;s<W*H;s++){if(vis[s]||p[s*4+3]<10)continue;const q=[s],l=[];vis[s]=1;while(q.length){const v=q.pop();l.push(v);const x=v%W,y=v/W|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,u=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||vis[u]||p[u*4+3]<10)continue;vis[u]=1;q.push(u)}}if(l.length>mejor.length)mejor=l}
  const ok=new Set(mejor);for(let s=0;s<W*H;s++)if(!ok.has(s))p[s*4+3]=0;g.putImageData(d,0,0);O[n+'.png']=c.toDataURL()}
 self.SALIDA=O;self.LISTO=1})().catch(e=>self.ERROR=String(e))"""
ALA = [(404,462),(560,437),(700,408),(845,381),(862,370),(905,302),(911,297),(929,296),(929,302),(894,385),(897,392),(885,394),(850,408),(770,447),(809,466),(809,472),(795,476),(710,476),(642,500),(695,527),(695,540),(555,542),(532,553),(563,571),(490,567),(455,555),(425,530),(408,500)]
c.js(JS.replace('ALA)', json.dumps(ALA) + ')')); t = time.time()
while time.time() - t < 60 and not c.js('self.LISTO||self.ERROR||0'): time.sleep(.3)
print(c.js('self.ERROR||"ok"'))
for n in c.js('Object.keys(self.SALIDA||{})'):
    b = base64.b64decode(c.js('SALIDA[%s]' % json.dumps(n)).split(',')[1]); open(os.path.join(SAL, n), 'wb').write(b); print(' ', n, len(b))
c.close()
