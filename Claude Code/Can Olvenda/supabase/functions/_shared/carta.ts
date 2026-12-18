// Carta de Caliu y consulta de alérgenos. La lista de platos con y sin un alérgeno la calcula el servidor
// con los datos de la carta: el modelo no la deduce, porque se equivocaba (dato sensible).
// carta-caliu.json se genera desde CONTENIDO.md con scripts/contenido-a-datos.mjs (no se edita a mano).
import DATOS from './carta-caliu.json' with { type: 'json' }
import type { Idioma } from './idioma.ts'

/** Carta con los nombres de los platos en un idioma, los mismos que se ven en la web. */
export function cartaEn(idioma: Idioma) {
  return DATOS.map((c) => ({
    ...c,
    platos: c.platos.map(({ nombreCa, nombreEn, ...p }) => ({ ...p, nombre: idioma === 'ca' ? nombreCa : idioma === 'en' ? nombreEn : p.nombre })),
  }))
}

// Los 14 del Reglamento UE 1169/2011, con los nombres que usa la carta.
export const ALERGENOS = [
  'Gluten', 'Crustáceos', 'Huevo', 'Pescado', 'Cacahuetes', 'Soja', 'Lácteos', 'Frutos de cáscara',
  'Apio', 'Mostaza', 'Sésamo', 'Sulfitos', 'Altramuces', 'Moluscos',
]

/** Separa toda la carta en platos que llevan alguno de los alérgenos y platos que no llevan ninguno. */
export function consultarAlergenos(pedidos: string[], idioma: Idioma) {
  const buscados = pedidos.map((a) => a.toLowerCase())
  const platos = cartaEn(idioma).flatMap((c) => c.platos.map((p) => ({ categoria: c.categoria, nombre: p.nombre, alergenos: p.alergenos })))
  const lleva = (p: { alergenos: string }) => buscados.some((a) => p.alergenos.toLowerCase().includes(a))
  return { sin: platos.filter((p) => !lleva(p)), con: platos.filter(lleva) }
}
