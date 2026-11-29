import { categorias, productoPorId } from '../data/products'
import type { Diccionario } from '../i18n/es'
import type { Datos } from '../i18n/datos'

export function descripcionDe(pathname: string, t: Diccionario, datos: Datos): string {
  const fijas: Record<string, string> = {
    '/': t.seo.inicio, '/tiendas': t.seo.tiendas, '/contacto': t.seo.contacto, '/ayuda': t.seo.ayuda, '/tallas': t.seo.tallas, '/preguntas-frecuentes': t.seo.faq, '/pagos': t.seo.pagos,
    '/legal': t.seo.legal, '/acceso': t.seo.acceso, '/finalizar': t.seo.finalizar, '/ofertas': t.seo.ofertas,
    '/historia': t.seo.historia, '/registro': t.seo.registro, '/cuenta': t.seo.cuenta,
  }
  if (fijas[pathname]) return fijas[pathname]
  const cat = pathname.match(/^\/categoria\/([^/]+)/)
  if (cat) {
    const c = categorias.find((x) => x.slug === cat[1])
    if (c) return t.seo.categoria(datos.categoria(c.slug, c.nombre))
  }
  const prod = pathname.match(/^\/producto\/([^/]+)/)
  if (prod) {
    const p = productoPorId(prod[1])
    if (p) return t.seo.producto(datos.nombre(p), datos.descripcion(p), datos.material(p.material).toLowerCase())
  }
  return t.seo.defecto
}

export function ponerDescripcion(texto: string) {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'description'
    document.head.appendChild(meta)
  }
  meta.content = texto
}
