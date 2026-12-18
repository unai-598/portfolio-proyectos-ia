// Datos del negocio (CONTENIDO.md, sección 1). Todo es inventado: Can Olvenda es un restaurante ficticio.
// Son iguales en los 3 idiomas.

export const NEGOCIO = {
  nombre: 'Can Olvenda',
  direccion: {
    calle: "Passatge d'Olvenda",
    barrio: 'Sarrià-Sant Gervasi',
    cp: '08017',
    ciudad: 'Barcelona',
    /** Tal cual en CONTENIDO.md: «Passatge d'Olvenda · Sarrià-Sant Gervasi · 08017 Barcelona». */
    completa: "Passatge d'Olvenda · Sarrià-Sant Gervasi · 08017 Barcelona",
  },
  telefono: { visible: '+34 900 000 000', href: 'tel:+34900000000' },
  correoReservas: 'reservas@canolvenda.example',
  correoGeneral: 'hola@canolvenda.example',
} as const

/**
 * Persona REAL que responde de los datos del chat Caliu (página de privacidad, en los 3 idiomas).
 * Solo nombre y correo. No se escriben aquí: salen de RESPONSABLE_NOMBRE y RESPONSABLE_CORREO
 * en `.env` (fuera de git) y en las variables de Vercel, para que no queden en GitHub.
 * Si faltan, la página sale con [PENDIENTE: …] resaltado.
 */
export const RESPONSABLE = {
  nombre: import.meta.env.RESPONSABLE_NOMBRE?.trim() || '[PENDIENTE: nombre]',
  correo: import.meta.env.RESPONSABLE_CORREO?.trim() || '[PENDIENTE: correo]',
}
