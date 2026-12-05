/**
 * Datos fijos del estudio (CONTENIDO.md §2). Los textos traducibles
 * (etiquetas, horario, dirección) están en src/i18n/ui.ts.
 */
export const estudio = {
  nombre: 'Vellerí Arquitectura',
  logo: 'VELLERÍ',
  fundacion: 2004,
  telefono: '+34 93 000 00 00',
  telefonoHref: 'tel:+34930000000',
  emailGeneral: 'hola@velleri.example',
  emailPresupuestos: 'proyectos@velleri.example',
  emailPrensa: 'estudio@velleri.example',
  cifras: {
    anios: '20+',
    proyectos: '180+',
    m2: '95.000',
    premios: '5',
  },
} as const;
