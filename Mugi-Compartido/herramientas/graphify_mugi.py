"""Consultas locales breves con actualizacion por cambios de codigo. Sin modelos."""
from pathlib import Path
import hashlib
import json
import os
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
CLI = ROOT / 'herramientas/graphify-env/Scripts/graphify.exe'

def main():
    args = sys.argv[1:]
    target = 'demo'
    if '--target' in args:
        i = args.index('--target')
        if i + 1 >= len(args):
            raise SystemExit('--target requiere demo o app')
        target = args[i + 1]
        del args[i:i + 2]
    if target not in ('demo', 'app'):
        raise SystemExit('Destino permitido: demo o app')
    if not args or args == ['--help']:
        print('graphify.cmd [--target demo|app] query "simbolo" [--budget 500]')
        print('graphify.cmd [--target demo|app] def simbolo | refresh')
        return 0
    if args[0] not in ('query', 'def', 'explain', 'path', 'affected', 'refresh'):
        raise SystemExit('Usa query, def, explain, path, affected o refresh; sin modelos.')
    if any(a == '--graph' or a.startswith('--graph=') for a in args):
        raise SystemExit('Selecciona el indice con --target, no --graph.')
    source = ROOT / ('app' if target == 'app' else 'pruebas/demo-animaciones-v14')
    output = ROOT / 'entregas' / ('mapa-codigo-app' if target == 'app' else 'mapa-codigo-demo')
    graph = output / 'graphify-out/graph.json'
    stamp = output / 'source-fingerprint.json'
    if not CLI.is_file() or not source.is_dir():
        raise SystemExit('Falta Graphify o el destino; revisa herramientas y la carpeta fuente.')
    files = sorted(p for p in source.rglob('*') if p.is_file()
                   and p.suffix.lower() in {'.js', '.html', '.css', '.py', '.json'}
                   and not any(v in p.relative_to(source).parts for v in
                               ('node_modules', '.git', 'graphify-out', 'capturas', '__pycache__'))
                   and not p.relative_to(source).as_posix().startswith('art/mugi/'))
    signature = hashlib.sha256()
    for p in files:
        signature.update(p.relative_to(source).as_posix().encode())
        signature.update(hashlib.sha256(p.read_bytes()).digest())
    fingerprint = signature.hexdigest()
    try:
        old = json.loads(stamp.read_text(encoding='utf-8')).get('sha256')
    except (OSError, ValueError):
        old = None
    env = dict(os.environ, PYTHONUTF8='1', PYTHONIOENCODING='utf-8')
    output.mkdir(parents=True, exist_ok=True)
    if not graph.is_file() or old != fingerprint or args[0] == 'refresh':
        # Lock for concurrent agents; no forced removal of another agent's lock.
        lock = output / '.refresh.lock'
        try:
            fd = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        except FileExistsError:
            raise SystemExit('Otro agente actualiza el indice. Reintenta luego o lee el fragmento directo.')
        try:
            os.close(fd)
            cmd = [str(CLI), 'extract', str(source), '--code-only', '--no-cluster',
                   '--max-workers', '1', '--out', str(output),
                   '--exclude', 'art/mugi/**', '--exclude', 'capturas/**']
            result = subprocess.run(cmd, cwd=ROOT, env=env, capture_output=True, text=True,
                                    encoding='utf-8', errors='replace')
            (output / 'ultima-actualizacion.log').write_text(result.stdout + result.stderr, encoding='utf-8')
            if result.returncode:
                print('Fallo al actualizar Graphify. Lee ultima-actualizacion.log o el codigo directamente.', file=sys.stderr)
                return result.returncode
            with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=output, delete=False) as f:
                json.dump({'sha256': fingerprint, 'target': target, 'source': str(source)}, f)
                temporary = Path(f.name)
            temporary.replace(stamp)
            print('Indice local actualizado: ' + target, file=sys.stderr)
        finally:
            lock.unlink(missing_ok=True)
    if args[0] == 'refresh':
        print('Indice listo: ' + target)
        return 0
    if args[0] == 'query' and not any(a == '--budget' or a.startswith('--budget=') for a in args):
        args += ['--budget', '500']
    return subprocess.run([str(CLI), *args, '--graph', str(graph)], cwd=ROOT, env=env).returncode

if __name__ == '__main__':
    sys.exit(main())
