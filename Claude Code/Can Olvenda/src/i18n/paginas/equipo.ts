// Textos de Equipo, copiados tal cual de CONTENIDO.md (sección 6). Las 5 personas están en src/data/equipo.json.
import type { Idioma } from '../rutas'

const es = {
  rotulo: 'Equipo',
  titular: 'Quién cocina *y quién le atiende*',
  entradilla: 'Somos 22 personas entre cocina y sala. Estas 5 llevan la casa cada día.',
  finalTexto: '¿Quiere conocerles en persona?',
}
export type TextosEquipo = typeof es

const ca: TextosEquipo = {
  rotulo: 'Equip',
  titular: "Qui cuina *i qui l'atén*",
  entradilla: 'Som 22 persones entre cuina i sala. Aquestes 5 porten la casa cada dia.',
  finalTexto: 'Els vol conèixer en persona?',
}

const en: TextosEquipo = {
  rotulo: 'Our team',
  titular: 'Who cooks *and who looks after you*',
  entradilla: 'There are 22 of us between the kitchen and the dining room. These 5 run the house every day.',
  finalTexto: 'Would you like to meet them in person?',
}

export const textosEquipo: Record<Idioma, TextosEquipo> = { es, ca, en }
