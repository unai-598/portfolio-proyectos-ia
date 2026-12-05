import type { Proyecto } from '@/lib/datos';

/** Meta descripción de una ficha: el primer texto del proyecto, recortado por palabras a ~155 caracteres. */
export function descripcionProyecto(p: Proyecto): string {
  const texto = p.introduccion ?? p.texto ?? p.nombre;
  if (texto.length <= 155) return texto;
  const corte = texto.slice(0, 154);
  return `${corte.slice(0, corte.lastIndexOf(' ')).replace(/[,.;:]$/, '')}…`;
}
