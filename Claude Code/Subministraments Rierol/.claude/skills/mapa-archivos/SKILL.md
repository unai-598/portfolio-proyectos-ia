---
name: mapa-archivos
description: Crea o pone al día MAPA-ARCHIVOS.md, una guía muy visual y en lenguaje sencillo que explica para qué sirve cada archivo del proyecto a una persona que no es técnica. Úsala al crear un proyecto, cada vez que se crea, mueve, cambia de nombre o borra un archivo, y siempre que el usuario pregunte por los archivos o las carpetas, aunque no diga «mapa»: «¿para qué sirve este archivo?», «no entiendo esta carpeta», «explícame qué hay en el proyecto», «¿dónde se cambian los textos?», «¿esto lo puedo borrar?».
---

# Mapa de archivos

Escribe `MAPA-ARCHIVOS.md` en la raíz del proyecto. Lo lee una persona que no programa y quiere saber, en pocos segundos, qué es cada archivo, si lo puede tocar y dónde se cambia cada cosa.

## Pasos

1. **Ver qué hay.** Desde la raíz del proyecto:
   `python .claude/skills/mapa-archivos/scripts/comprobar_mapa.py .`
   Dice qué archivos faltan en el mapa, cuáles sobran y qué grupos tienen mal el número. Si el mapa no existe, salen todos como que faltan.
2. **Entender cada archivo antes de explicarlo.** Mira `CLAUDE.md` y `PRD.md`, y abre el archivo si con eso no queda claro qué hace. El nombre solo no basta. Los `.env` no se abren nunca: se explica para qué son sin mirar lo que llevan dentro.
3. **Escribir el mapa** con la forma de abajo. Si ya existe, cambia solo las filas afectadas y la fecha.
4. **Comprobar.** Repite el paso 1 hasta que diga «Mapa completo».
5. **Contárselo al usuario** en 1 o 2 frases. Si preguntó por un archivo concreto, contesta primero a eso.

## Forma del mapa

Las partes van siempre en este orden:

1. **Título, fecha y 1 frase** que dice qué es el proyecto.
2. **Colores**: la leyenda de los 4 símbolos.
3. **De un vistazo**: un dibujo con el camino de la idea a la web publicada y otro con las carpetas principales. Solo salen cosas que existen.
4. **Quiero cambiar…**: tabla con las 5 a 8 cosas que esta persona querrá cambiar en este proyecto y en qué archivo está cada una.
5. **Archivo por archivo**: 1 apartado por tema, no por carpeta, de lo más útil para el usuario a lo más técnico. Cada apartado lleva 1 frase y su tabla. Los apartados técnicos van plegados con `<details>`, para que el mapa se lea rápido.

Los 4 símbolos:

| Símbolo | Significa | Ejemplos |
|---|---|---|
| 🟢 | Puedes abrirlo y cambiarlo tú | `PRD.md`, `CONTENIDO.md` |
| 🟡 | Ábrelo si quieres, pero pide el cambio a Claude | páginas, estilos, datos |
| 🔑 | Lleva una clave secreta: solo la escribes tú y no se comparte | `.env` |
| ⚫ | Se hace solo: no hace falta abrirlo | `node_modules/`, `dist/` |

### Cómo se escribe cada fila

- **Archivo**: enlace con el nombre corto y la ruta desde la raíz: `[Pie.astro](src/components/Pie.astro)`. Si la ruta lleva espacios: `[x](<ruta con espacios>)`. Los `.env` y las carpetas automáticas van sin enlace, entre comillas de código (`` `node_modules/` ``), porque no se suben a GitHub.
- **Para qué sirve**: 1 frase corta, de unas 15 palabras, que dice qué se nota en la web o en el trabajo gracias a ese archivo. Empieza por lo que hace: «La franja de abajo de todas las páginas, con los enlaces legales».
- **Palabras técnicas**: se cambian por lo que significan. «Componente» es una pieza de la página; «build» es preparar la web para publicarla; «test» es una comprobación automática; «hook» es un aviso automático; «script» es una tarea que se lanza a mano.
- **¿Lo toco?**: 1 de los 4 símbolos.

Si al cambiar un archivo 🟢 hay que hacer algo más, se dice en su fila: «Después, pide a Claude que pase el cambio a la web».

### Cuándo se juntan archivos

- **Muchos archivos iguales** (fotos, letras, pedidos de prueba): 1 fila con enlace a la carpeta y el número exacto: `[pedidos/](evaluacion/pedidos/) · 100 archivos`.
- **Varios archivos de código que hacen lo mismo** (por ejemplo, las comprobaciones automáticas): 1 fila con el enlace de cada uno, separados por ` · `.
- **Cada skill** de `.claude/skills/`: 1 fila con enlace a su carpeta.
- **El resto**: 1 fila por archivo.

## Ejemplo

````markdown
# Mapa de archivos · Clínica Montalt

Actualizado el 14-3-2027. Es la web de una clínica dental inventada, con reserva de cita.

🟢 Puedes cambiarlo tú  ·  🟡 Pide el cambio a Claude  ·  🔑 Clave secreta, no se comparte  ·  ⚫ Se hace solo

## De un vistazo

```text
 1. LA IDEA        2. LOS TEXTOS        3. LA WEB             4. LISTA PARA PUBLICAR
 ┌──────────┐      ┌──────────────┐     ┌────────────────┐    ┌─────────┐
 │  PRD.md  │ ───► │ CONTENIDO.md │ ──► │ src/ + public/ │ ─► │  dist/  │
 └──────────┘      └──────────────┘     └────────────────┘    └─────────┘
 qué tiene         qué dice             las páginas           la copia que
 que tener         cada página          y las fotos           ven los visitantes
```

```text
📁 Clínica Montalt
├── 📄 PRD.md · CONTENIDO.md · CLAUDE.md   los documentos que mandan
├── 📁 src/                                la web por dentro
├── 📁 public/                             fotos, letras e icono
└── 📁 .claude/                            los ayudantes de Claude
```

## Quiero cambiar…

| Quiero cambiar… | Está en | ¿Lo toco? |
|---|---|:---:|
| Una frase de la web | [CONTENIDO.md](CONTENIDO.md). Después, pide a Claude que la pase a la web | 🟢 |
| Los colores o las letras | [global.css](src/styles/global.css) | 🟡 |

## Archivo por archivo

### 📌 Los documentos que mandan
Aquí se decide todo antes de tocar la web.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [PRD.md](PRD.md) | La lista de lo que tiene que tener la web y cómo se sabe que está bien | 🟢 |

<details>
<summary><b>⚙️ Ajustes técnicos</b> · 2 archivos y 1 carpeta</summary>

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [package.json](package.json) | La lista de programas que necesita la web y las órdenes para arrancarla | 🟡 |
| [package-lock.json](package-lock.json) | La versión exacta de cada uno de esos programas | ⚫ |
| `node_modules/` | Los programas ya descargados. Si se borra, se vuelve a descargar | ⚫ |

</details>
````

Los emojis valen solo en este documento interno: la web sigue sin llevarlos.
