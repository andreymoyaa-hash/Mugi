---
name: ai-team-handoff
description: "Pasar trabajo entre Claude, ChatGPT y Gemini sin perder contexto: carpeta de relevo, prompts listos, skills en formato portátil y reglas para que cada IA deje su trabajo guardado."
---

# ai-team-handoff

**Propósito.** Pasar trabajo entre Claude, ChatGPT y Gemini sin perder contexto: carpeta de relevo, prompts listos, skills en formato portátil y reglas para que cada IA deje su trabajo guardado.

**Cuándo usarla.** Cuando se acaban los tokens de una IA, cuando Andy quiere que otra IA siga una tarea, o al recibir trabajo hecho por otra IA.

## Procedimiento
1. Usá `academia-2d/relevo/`: README, PROMPT-MAESTRO y la carpeta `prompts/`.
2. Pegá el prompt maestro como instrucciones del Gem o GPT personalizado y subí `relevo/skills/TODAS-LAS-SKILLS.md` como conocimiento.
3. Cada sesión empieza leyendo PROGRESO.md y PENDIENTES.md y termina actualizándolos.
4. Lo que haga otra IA (texto, imágenes) entra al repositorio por Andy o por Claude, con su origen anotado.
5. El trabajo de otra IA se revisa igual que el propio: analizador para animaciones, CANON para historia.

## Errores frecuentes
- Pedirle a otra IA que «siga» sin darle el estado actual
- Aceptar imágenes generadas sin pasar el analizador
- Perder decisiones de Andy porque quedaron en un chat

## Criterios de calidad
- Cualquier IA puede retomar con solo la carpeta de relevo y el repositorio
- Cada decisión queda escrita en el repositorio

## Ejemplo práctico
Gemini genera la pose 07 de Sumi con el prompt de la guía; Andy la sube a `entrada/sumi/`; Claude corre el analizador y actualiza PENDIENTES.md.

## Herramientas
- academia-2d/relevo/
- academia-2d/relevo/herramientas/analizar_ciclo.py (versión en Python para ChatGPT o Gemini)

## Validación
Una IA sin contexto previo puede contestar «¿qué sigue?» con solo leer el relevo.

## Limitaciones conocidas
ChatGPT y Gemini no pueden hacer push al repositorio por sí solos: Andy sube sus resultados.

## Fuentes
- Experiencia de esta sesión
