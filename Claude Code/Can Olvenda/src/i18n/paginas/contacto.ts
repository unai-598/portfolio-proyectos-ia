// Textos de Contacto, copiados tal cual de CONTENIDO.md (sección 8). El horario y «Cómo llegar» están en src/i18n/ui.ts.
import type { Idioma } from '../rutas'

const es = {
  rotulo: 'Contacto',
  titular: 'Hablemos',
  entradilla:
    'Para celebraciones, grupos de más de 8 personas, el salón privado o cualquier duda, escríbanos. Respondemos en 2 días laborables.',
  rotuloDireccion: 'Dirección',
  rotuloTelefono: 'Teléfono',
  rotuloCorreo: 'Correo',
  rotuloHorario: 'Horario',
  campos: {
    nombre: 'Nombre',
    correo: 'Correo electrónico',
    asunto: 'Asunto (opcional)',
    opciones: ['Grupo de más de 8', 'Salón privado', 'Celebración', 'Alergias', 'Otra consulta'],
    mensaje: 'Mensaje',
    privacidad: 'He leído y acepto la [política de privacidad](/privacidad/).',
    enviar: 'Enviar consulta',
  },
  errores: {
    nombreVacio: 'Escriba su nombre.',
    correoVacio: 'Escriba su correo electrónico.',
    correoMal: 'Revise el correo: debe tener la forma nombre@dominio.com.',
    mensajeVacio: 'Escriba su consulta.',
    privacidad: 'Para enviar la consulta, acepte la política de privacidad.',
  },
  confirmacion: 'Gracias, {nombre}. Hemos recibido su consulta.',
  avisoDemo: 'Esta web es una demostración: su mensaje no se ha enviado ni guardado.',
  otra: 'Escribir otra consulta',
}
export type TextosContacto = typeof es

const ca: TextosContacto = {
  rotulo: 'Contacte',
  titular: 'Parlem',
  entradilla:
    "Per a celebracions, grups de més de 8 persones, el saló privat o qualsevol dubte, escrigui'ns. Responem en 2 dies laborables.",
  rotuloDireccion: 'Adreça',
  rotuloTelefono: 'Telèfon',
  rotuloCorreo: 'Correu',
  rotuloHorario: 'Horari',
  campos: {
    nombre: 'Nom',
    correo: 'Correu electrònic',
    asunto: 'Assumpte (opcional)',
    opciones: ['Grup de més de 8', 'Saló privat', 'Celebració', 'Al·lèrgies', 'Una altra consulta'],
    mensaje: 'Missatge',
    privacidad: 'He llegit i accepto la [política de privacitat](/ca/privacitat/).',
    enviar: 'Enviar la consulta',
  },
  errores: {
    nombreVacio: 'Escrigui el seu nom.',
    correoVacio: 'Escrigui el seu correu electrònic.',
    correoMal: 'Revisi el correu: ha de tenir la forma nom@domini.com.',
    mensajeVacio: 'Escrigui la seva consulta.',
    privacidad: 'Per enviar la consulta, accepti la política de privacitat.',
  },
  confirmacion: 'Gràcies, {nombre}. Hem rebut la seva consulta.',
  avisoDemo: "Aquest web és una demostració: el seu missatge no s'ha enviat ni desat.",
  otra: 'Escriure una altra consulta',
}

const en: TextosContacto = {
  rotulo: 'Contact',
  titular: 'Get in touch',
  entradilla:
    'For celebrations, groups of more than 8, the private room or any question, please write to us. We reply within 2 working days.',
  rotuloDireccion: 'Address',
  rotuloTelefono: 'Phone',
  rotuloCorreo: 'Email',
  rotuloHorario: 'Opening hours',
  campos: {
    nombre: 'Name',
    correo: 'Email',
    asunto: 'Subject (optional)',
    opciones: ['Group of more than 8', 'Private room', 'Celebration', 'Allergies', 'Other enquiry'],
    mensaje: 'Message',
    privacidad: 'I have read and accept the [privacy policy](/en/privacy/).',
    enviar: 'Send enquiry',
  },
  errores: {
    nombreVacio: 'Please enter your name.',
    correoVacio: 'Please enter your email address.',
    correoMal: 'Please check your email: it should look like name@domain.com.',
    mensajeVacio: 'Please write your enquiry.',
    privacidad: 'To send your enquiry, please accept the privacy policy.',
  },
  confirmacion: 'Thank you, {nombre}. We have received your enquiry.',
  avisoDemo: 'This website is a demo: your message has not been sent or stored.',
  otra: 'Write another enquiry',
}

export const textosContacto: Record<Idioma, TextosContacto> = { es, ca, en }
