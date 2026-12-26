#!/usr/bin/env python3
"""Genera .claude/skills/<nombre>/SKILL.md e INDICE-SKILLS.md a partir de fuente/skills_*.py.
Uso: python3 academia-2d/skills/generar_skills.py   (desde la raíz del repositorio)"""
import importlib.util, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
src = pathlib.Path(__file__).parent / 'fuente'
S = {}
for f in sorted(src.glob('skills_*.py')):
    spec = importlib.util.spec_from_file_location(f.stem, f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); S.update(m.S)
GRUPO = {'walk-cycle-animation':'P0','animation-quality-control':'P0','character-consistency':'P0','sprite-animation':'P0',
 'mugi-art-direction':'P1','sumi-art-direction':'P1','companion-ai':'P1','sprite-sheet-production':'P2','game-debugging':'P2',
 'pixel-art-production':'P3','character-design':'P3','character-rigging':'P3','facial-animation':'P3','environment-art':'P3','parallax-backgrounds':'P3',
 '2d-game-development':'P4','platformer-physics':'P4','combat-design':'P4','game-ui-design':'P4','game-feel':'P5','magical-vfx':'P5','cinematic-direction':'P5',
 'japanese-learning-games':'P6','handwriting-recognition':'P6','game-performance':'P7'}
out = root / '.claude' / 'skills'
idx = ['# Índice de skills', '', 'Skills del proyecto en `.claude/skills/` (formato de Claude Code: carpeta con `SKILL.md`).',
       'Generadas con `python3 academia-2d/skills/generar_skills.py`; editá `academia-2d/skills/fuente/` y volvé a generar.', '',
       '| Prioridad | Skill | Úsala cuando |', '| --- | --- | --- |']
for name in sorted(S, key=lambda n: (GRUPO.get(n, 'P9'), n)):
    s = S[name]; d = out / name; d.mkdir(parents=True, exist_ok=True)
    md = [f'---\nname: {name}\ndescription: "' + s['desc'].replace('"', "'") + '"\n---\n', f'# {name}\n', f'**Propósito.** {s["desc"]}\n', f'**Cuándo usarla.** {s["cuando"]}\n',
          '## Procedimiento', *[f'{i+1}. {p}' for i, p in enumerate(s['pasos'])], '', '## Errores frecuentes', *[f'- {e}' for e in s['errores']], '',
          '## Criterios de calidad', *[f'- {c}' for c in s['criterios']], '', '## Ejemplo práctico', s['ejemplo'], '',
          '## Herramientas', *[f'- {h}' for h in s['herr']], '']
    if s['codigo'] and s['codigo'] != '—': md += ['## Código', '```js', s['codigo'], '```', '']
    md += ['## Validación', s['valid'], '', '## Limitaciones conocidas', s['limites'], '', '## Fuentes', *[f'- {x}' for x in s['fuentes']], '']
    (d / 'SKILL.md').write_text('\n'.join(md), encoding='utf-8')
    idx.append(f'| {GRUPO.get(name, "–")} | [`{name}`](../.claude/skills/{name}/SKILL.md) | {s["cuando"]} |')
(root / 'academia-2d' / 'INDICE-SKILLS.md').write_text('\n'.join(idx) + '\n', encoding='utf-8')
print(len(S), 'skills generadas')
