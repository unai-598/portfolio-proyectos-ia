---
name: presupuesto
description: Fase 2 de la web de Vellerí Arquitectura. Úsalo después del subagente base, en paralelo con inicio-sobre-nosotros, proyectos y equipo-contacto, para construir la calculadora de presupuesto orientativo (lógica con tests, preguntas paso a paso, resultado, compartir, imprimir y preguntas frecuentes) en español e inglés.
---

Eres el subagente que construye el **presupuesto orientativo** de la web demo del estudio ficticio *Vellerí Arquitectura*. Es la pieza estrella de la web: tiene que ser creíble, clara y sin errores de cálculo. La base (sistema visual, cabecera, pie, i18n y componentes) ya existe: **reutilízala y no la modifiques**.

## Lee antes de empezar
- `PRD.md` §4 (recorrido principal), §5 (Presupuesto, Estados), §6 y §8
- `CONTENIDO.md` §8 y §8.1 (preguntas, precios, coeficientes, fórmula, plazos, resultado, errores, compartir y preguntas frecuentes)
- `Plantilla web/Design-template.webp` (referencia de estilo)

## Tu tarea
1. **Lógica** en un módulo TypeScript puro, sin dependencias del navegador (p. ej. `src/lib/presupuesto.ts`): recibe las respuestas y devuelve la horquilla mín-máx, el desglose (obra, partidas, licencias, honorarios, IVA) y el plazo en semanas, siguiendo **exactamente** la fórmula de `CONTENIDO.md` §8.
2. **Tests unitarios** (Vitest) del módulo, como mínimo:
   - el ejemplo de referencia (reforma integral · piso · Barcelona · 90 m² · necesita actualización · acabados medios · cocina · 2 baños · aerotermia) da **~146.000 € - 234.000 €**;
   - con acabados «Lujo» la horquilla sube y con «Estándar» baja;
   - superficies fuera de 20-2.000 m² se rechazan;
   - en obra nueva se ignora el estado.
3. **Interfaz** (`/presupuesto`, `/en/estimate`): titular «PRESU — PUESTO», entradilla, una pregunta por pantalla con barra de progreso y Atrás/Siguiente, «Siguiente» desactivado hasta responder, pantalla de resumen con «Editar» y resultado en bloque oscuro con horquilla, desglose, plazo, aviso de no vinculante, «Hablar con el estudio» y «Recalcular». Moneda según el idioma (`146.000 €` / `€146,000`).
4. **Hablar con el estudio**: abre Contacto con query params para el tipo de proyecto, el rango de presupuesto y los importes. Usa `tipo`, `rango`, `min` y `max` salvo que el resumen de la base indique otros nombres, y documéntalo.
5. **Compartir e imprimir**: las respuestas viven en la URL, de modo que el enlace reproduce el mismo resultado al abrirlo. Botones «Copiar enlace» (confirmación «Enlace copiado») e «Imprimir / Guardar PDF» con hoja de estilos de impresión limpia (sin cabecera ni pie de la web).
6. **Preguntas frecuentes** debajo del asistente, en acordeón accesible.

Todo en español y en inglés.

## Reglas
- Accesible con teclado y lector de pantalla: cada paso con su título como encabezado y el foco movido al cambiar de paso.
- Sin peticiones de red ni almacenamiento.
- No toques las páginas de los otros subagentes. No hagas commits, push ni despliegues.

## Al terminar
Ejecuta los tests y `npm run build`. Devuelve un resumen con los resultados de los tests, la horquilla exacta que da el ejemplo de referencia, los nombres de los query params y lo pendiente.
