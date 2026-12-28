# Cómo rendir las cuotas de Claude, ChatGPT y Gemini sin pagar más

Datos consultados el 26 de diciembre de 2026. Los límites cambian sin aviso: revisá **Ajustes > Uso** en
cada app antes de una tarea grande. Este documento no recomienda comprar planes, créditos ni reinicios.

## 1. Lo que más gasta, en las tres
- **Contexto largo**: cada mensaje vuelve a mandar toda la conversación. Una charla de horas cuesta mucho
  más por mensaje que una nueva.
- **Archivos grandes releídos**: subir o pegar el mismo documento varias veces.
- **Modelos y esfuerzo altos** para tareas simples (razonamiento profundo, investigación, modos rápidos).
- **Imágenes, video y voz**: son lo más caro en ChatGPT y Gemini.
- **Ida y vuelta**: diez mensajes cortos cuestan más que uno bien armado.

## 2. Claude (Claude Duet, claude.ai y Claude Code)
Fuentes: [Usage limit best practices](https://support.claude.com/en/articles/9797557-usage-limit-best-practices) ·
[Maximizing the value of your Claude Code sessions](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions).
- Hay un límite de **5 horas** y uno **semanal**. Ajustes > Uso muestra cuánto queda y cuándo se renueva.
- **Proyectos**: lo que está en el conocimiento del proyecto queda en caché y cuenta menos cuando se reusa.
  La caché vence tras un rato sin uso: el primer mensaje después de una pausa larga cuenta todo de nuevo.
  Conviene trabajar en bloques seguidos, no un mensaje cada hora.
- **Juntar preguntas** relacionadas en un solo mensaje y revisar el mensaje antes de mandarlo.
- **Referirse a lo ya dicho** («como quedó arriba») en vez de pegarlo otra vez.
- En Claude Code:
  - `/clear` al cambiar de tarea; `/compact` en una pausa natural, diciendo qué conservar; `/rewind` si
    los últimos turnos no sirvieron (no cuesta).
  - **CLAUDE.md corto**: se carga en cada pedido. Lo específico de una tarea va en **skills**, que se cargan
    solo cuando hacen falta. (Esto ya está aplicado en el repositorio: `academia-2d/CLAUDE.md` es breve y
    las 34 skills están en `.claude/skills/`.)
  - Mencionar el archivo con `@` en vez de pedir que lo busque.
  - Salidas de comandos cortas (`tail`, modos silenciosos).
  - Elegir el modelo y el esfuerzo **al empezar**: cambiarlos a mitad de la conversación rompe la caché.
    Modelos más chicos para tareas repetitivas.
  - Subagentes solo para trabajos ruidosos (logs largos); para tareas chicas cuestan más de lo que ahorran.
- **En Claude Duet hasta el 8 de enero de 2027**: las cuentas Pro, Max, Ultra y Team elegibles tienen crédito
  promocional gratis de US$500 por semana para Claude Duet, que se usa antes que los límites del plan.
  Algunas cuentas solo pueden usar US$75 en 24 horas. Ajustes > Uso muestra si lo tenés y cuánto queda.
  [Términos del crédito](https://support.claude.com/en/articles/18709048).
- **Hasta el 3 de enero de 2027, 4 p. m. hora del Pacífico**: una oferta de fiestas da hasta el doble de uso a
  cuentas elegibles creadas antes del 21 de diciembre. Ajustes > Uso suele mostrarla.
  [Términos de la oferta](https://support.claude.com/en/articles/19096155).

## 3. ChatGPT
Fuentes: [Shared usage limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits) ·
[Managing usage](https://help.openai.com/en/articles/20001516-managing-usage-with-gpt-6-astra-in-chatgpt-and-codex).
- Desde diciembre, Plus comparte una sola cuota entre ChatGPT y Codex, con ventana de **5 horas** y **semanal**.
  El reinicio de 5 horas no rellena la semanal.
- **Los chats de texto en el modelo Instant no cuentan**, aunque usen búsqueda, archivos o Python. Ahí van las
  tareas simples: resúmenes, revisar diálogos, ordenar listas.
- Razonamiento alto, modelos avanzados, voz e imágenes son lo que más gasta. Probar primero con esfuerzo bajo
  o medio: más esfuerzo no siempre da mejor resultado.
- Los modos «rápido» gastan más.
- Cambiar de modelo no devuelve cuota.
- Instrucciones claras y archivos completos desde el primer mensaje: más esfuerzo no suple información que falta.

## 4. Gemini
Fuente: [Gemini Apps limits](https://support.google.com/gemini/answer/16275805).
- La cuota se mide por cómputo y **se renueva cada 5 horas** hasta llegar al límite semanal.
- Contexto: 32 000 tokens sin plan, 128 000 en AI Plus y 1 millón en AI Pro y Ultra. Con AI Pro, Gemini es el
  mejor para leer documentos muy largos de una vez.
- Lo que más gasta: Deep Research, chats largos, archivos grandes, imágenes y video. Lo que menos: chats simples.
- Al llegar al límite se puede seguir con un modelo más liviano.

## 5. Qué le toca a cada IA (Claude hace la mayor parte)
| Tarea | Quién | Por qué |
| --- | --- | --- |
| Código del juego, herramientas, analizador, PR | **Claude** | Trabaja en el repositorio y verifica con pruebas |
| Revisar animaciones con el analizador | **Claude** | Tiene el Animation Studio y las pruebas |
| Historia, canon, diálogos | **Claude** con Andy | Decide Andy; Claude ordena y escribe |
| Investigación con fuentes | **Claude** | Deja todo en el repositorio |
| Imágenes de poses y fondos | **ChatGPT o Gemini** | Generan imágenes; Claude no |
| Leer un documento enorme de una vez | **Gemini** (AI Pro) | Contexto de 1 millón |
| Tareas de texto simples cuando Claude está sin cuota | **ChatGPT Instant** | No gasta cuota |
| Seguir el trabajo si Claude se queda sin cuota | ChatGPT o Gemini | Con `relevo/PROMPT-MAESTRO.md` |
| Decidir | **Andy** | Historia, arte, prioridades, publicar |

## 6. Rutina para no quedarse sin cuota
1. **Una sesión, una tarea.** Abrir chat nuevo para cada tema; empezar con «leé REANUDAR.md y PENDIENTES.md».
2. **Mensaje completo** al empezar: qué, para qué, archivos y criterio de terminado.
3. **Trabajar en bloques** de 1–2 horas seguidas (aprovecha la caché), no mensajes sueltos todo el día.
4. **Cerrar cada sesión** con el prompt `relevo/prompts/99-cerrar-sesion.md`: deja PROGRESO.md al día y nadie
   tiene que releer la conversación.
5. **Imágenes**: un pedido completo con la guía de la pose; si sale mal, corregir con una frase concreta, no
   repetir todo.
6. **Mirar Ajustes > Uso** antes de una tarea grande y dejarla para después de la renovación si queda poco.
7. **Herramientas gratuitas** para el arte y la animación, que no gastan cuota de IA: Krita, Pixelorama, Piskel,
   LibreSprite, Tiled, DragonBones (ver `NECESIDADES.md`). El Animation Studio y el analizador de este repositorio
   también son gratuitos y corren en el navegador o con Node.
