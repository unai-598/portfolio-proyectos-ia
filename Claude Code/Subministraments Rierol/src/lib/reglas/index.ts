// Reglas compartidas por la demo (navegador), la función de Supabase (Deno) y `npm run evaluar` (Node).
// Es la parte de la herramienta SIN IA: buscar en el catálogo, comprobar referencias, el color de cada
// línea, las cuentas y el borrador de respuesta. Un cambio aquí cambia la demo y la prueba a la vez.
//
// Las importaciones llevan la extensión .ts a propósito: así funcionan igual en Astro/Vite, en Node
// (sin compilar) y en Deno. No importar aquí nada de Astro ni alias «@/».
export * from './normalizar.ts'
export * from './catalogo.ts'
export * from './clientes.ts'
export * from './ia.ts'
export * from './revision.ts'
export * from './borrador.ts'
