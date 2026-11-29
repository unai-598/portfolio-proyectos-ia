export interface Tienda {
  id: 'madrid' | 'sevilla'
  nombre: string
  ciudad: string
  direccion: string
  telefono: string
  telefonoHref: string
  email: string
  horario: string
  comoLlegar: string[]
  // Posición del marcador en el mapa esquemático (viewBox 400 x 260).
  punto: { x: number; y: number }
}

export const tiendas: Tienda[] = [
  {
    id: 'madrid',
    nombre: 'Tienda insignia',
    ciudad: 'Madrid',
    direccion: 'Calle del Alférez Montoya 14, 28001 Madrid',
    telefono: '91 555 01 42',
    telefonoHref: 'tel:+34915550142',
    email: 'contacto@ferrerquintana.example',
    horario: 'Lunes a viernes, 10:00h-14:00h y 16:00h-20:00h; sábado, 10:00h-14:00h',
    comoLlegar: [
      'En metro: a cinco minutos a pie desde la parada más cercana.',
      'En coche: aparcamiento público a doscientos metros.',
      'A pie: la entrada está en la acera de los pares, junto al portal número 14.',
    ],
    punto: { x: 210, y: 118 },
  },
  {
    id: 'sevilla',
    nombre: 'Segunda tienda',
    ciudad: 'Sevilla',
    direccion: 'Paseo de las Acacias 7, Sevilla',
    telefono: '95 555 01 42',
    telefonoHref: 'tel:+34955550142',
    email: 'sevilla@ferrerquintana.example',
    horario: 'Lunes a viernes, 10:00h-14:00h y 16:00h-20:00h; sábado, 10:00h-14:00h',
    comoLlegar: [
      'En tranvía: parada a tres minutos a pie.',
      'En coche: aparcamiento subterráneo a cien metros.',
      'A pie: el local da al paseo, bajo los soportales.',
    ],
    punto: { x: 150, y: 150 },
  },
]
