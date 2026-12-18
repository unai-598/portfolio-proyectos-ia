// Convierte el marcado sencillo de CONTENIDO.md en HTML seguro:
//   *texto*       → <em>texto</em>   (cursiva de los titulares)
//   [texto](/url) → <a href="/url">texto</a>   (enlaces internos, p. ej. la casilla de privacidad)
// Todo lo demás se escapa.

const escapar = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function textoRico(texto: string, claseEnlace = 'enlace'): string {
  return escapar(texto)
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (_m, t: string, url: string) => `<a class="${claseEnlace}" href="${url}">${t}</a>`)
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
}

/** Quita el marcado (para <title>, aria-label, etc.). */
export function textoPlano(texto: string): string {
  return texto.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*([^*]+)\*/g, '$1')
}
