// Lectores de pantalla: lee en voz alta los cambios de estado (PRD, apartado 6; CONTENIDO.md, apartado 11).
// El Layout ya incluye las 2 regiones vivas (#anuncios-educado y #anuncios-urgente). Solo navegador.
//
// Uso en un <script> de un componente:
//   import { anunciar } from '@/lib/anunciar'
//   import { T, rellenar } from '@/data/textos'
//   anunciar(rellenar(T.lectorPantalla.totalCambia, { total: '123,45' }))
//   anunciar(T.errores.fallaIA, 'urgente')

export function anunciar(texto: string, prioridad: 'educado' | 'urgente' = 'educado'): void {
  const region = document.getElementById(`anuncios-${prioridad}`)
  if (!region) return
  // Se vacía y se vuelve a escribir en el siguiente fotograma para que se lea aunque el texto se repita.
  region.textContent = ''
  requestAnimationFrame(() => {
    region.textContent = texto
  })
}
