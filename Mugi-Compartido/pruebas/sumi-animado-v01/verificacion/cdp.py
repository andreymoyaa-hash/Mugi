"""Maneja un Chrome sin ventana por su protocolo de depuración. Solo usa la biblioteca estándar de Python."""
import base64,json,os,pathlib,shutil,socket,struct,subprocess,tempfile,time,urllib.request
def buscar_chrome():
    opciones=[os.environ.get('CHROME','')]+[os.path.join(os.environ.get(v,''),r'Google\Chrome\Application\chrome.exe') for v in('ProgramFiles','ProgramFiles(x86)','LOCALAPPDATA')]
    for p in opciones+[shutil.which('google-chrome') or '',shutil.which('chromium') or '']:
        if p and os.path.isfile(p): return p
    raise SystemExit('No encontré Google Chrome. Indicá su ruta en la variable de entorno CHROME.')
class Chrome:
    def __init__(s):
        s.dir=tempfile.mkdtemp(prefix='mugi-prueba-')
        s.p=subprocess.Popen([buscar_chrome(),'--headless=new','--remote-debugging-port=0',f'--user-data-dir={s.dir}','--no-first-run','--mute-audio','--window-size=1280,900','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        t=None
        for _ in range(120):
            try:
                port=int(pathlib.Path(s.dir,'DevToolsActivePort').read_text().split()[0])
                t=[x for x in json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json')) if x['type']=='page'][0]; break
            except Exception: time.sleep(.25)
        if not t: raise SystemExit('Chrome no respondió.')
        path=t['webSocketDebuggerUrl'].split(str(port),1)[1]
        s.k=socket.create_connection(('127.0.0.1',port)); s.k.settimeout(90)
        s.k.sendall(f'GET {path} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {base64.b64encode(os.urandom(16)).decode()}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode())
        b=b''
        while b'\r\n\r\n' not in b: b+=s.k.recv(1)
        s.n=0; s.events=[]
        for d in ['Page','Runtime','Network','Log']: s.cmd(d+'.enable')
    def _rx(s,n):
        b=b''
        while len(b)<n:
            c=s.k.recv(n-len(b))
            if not c: raise EOFError
            b+=c
        return b
    def recv(s):
        out=b''
        while True:
            h=s._rx(2); fin=h[0]&128; op=h[0]&15; l=h[1]&127
            if l==126:l=struct.unpack('>H',s._rx(2))[0]
            elif l==127:l=struct.unpack('>Q',s._rx(8))[0]
            d=s._rx(l)
            if op in(9,10): continue
            out+=d
            if fin: return json.loads(out)
    def cmd(s,m,**p):
        s.n+=1; d=json.dumps({'id':s.n,'method':m,'params':p}).encode(); mask=os.urandom(4)
        h=b'\x81'+(bytes([128|len(d)]) if len(d)<126 else b'\xfe'+struct.pack('>H',len(d)) if len(d)<65536 else b'\xff'+struct.pack('>Q',len(d)))
        s.k.sendall(h+mask+bytes(c^mask[i%4] for i,c in enumerate(d)))
        while True:
            r=s.recv()
            if r.get('id')==s.n:
                if 'error' in r: raise RuntimeError(r['error'])
                return r['result']
            s.events.append(r)
    def js(s,e):
        r=s.cmd('Runtime.evaluate',expression=e,awaitPromise=True,returnByValue=True)
        if 'exceptionDetails' in r: raise RuntimeError(json.dumps(r['exceptionDetails'])[:900])
        return r['result'].get('value')
    def shot(s,path):
        open(path,'wb').write(base64.b64decode(s.cmd('Page.captureScreenshot',format='png')['data']))
    def problems(s):
        o=[]
        for e in s.events:
            m,p=e.get('method'),e.get('params',{})
            if m=='Runtime.exceptionThrown': o.append(str(p)[:400])
            if m=='Network.responseReceived' and p['response']['status']>=400: o.append(f"{p['response']['status']} {p['response']['url']}")
            if m=='Network.loadingFailed': o.append('failed '+p.get('errorText',''))
            if m=='Runtime.consoleAPICalled' and p['type'] in('error','warning'): o.append(str(p['args'])[:300])
        return o
    def close(s):
        try: s.cmd('Browser.close')
        except Exception: pass
        try: s.p.wait(20)
        except Exception: s.p.kill()
        shutil.rmtree(s.dir,ignore_errors=True) # perfil temporal creado arriba
