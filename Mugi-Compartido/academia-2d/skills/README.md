# Skills

Las skills listas para Claude Code están en [`/.claude/skills/`](../../.claude/skills/) (una carpeta por skill
con su `SKILL.md`). El índice para encontrarlas sin abrirlas todas: [`../INDICE-SKILLS.md`](../INDICE-SKILLS.md).

Para editar una skill, cambiá su texto en `fuente/skills_a.py` o `fuente/skills_b.py` y regenerá:

```bash
python3 academia-2d/skills/generar_skills.py
```

Así el formato (frontmatter, secciones y el índice) queda igual en las 25.
