/**
 * Textos de la página de Contacto (CONTENIDO §7), en ES y EN.
 * Los datos del estudio (dirección, horario, etiquetas del bloque oscuro)
 * están en src/i18n/ui.ts (claves contacto.*) y src/lib/estudio.ts.
 */
import type { Idioma } from '@/i18n/rutas';
import type { CodigoError, TipoProyecto } from '@/lib/contacto';

type Opciones<T extends string = string> = Array<{ valor: T; etiqueta: string }>;

export interface TextosContacto {
  titularAccesible: string;
  entradilla: string;
  formularioEtiqueta: string;
  obligatorios: string;
  obligatorioSr: string;
  elige: string;
  campos: {
    nombre: string;
    apellidos: string;
    email: string;
    telefono: string;
    tipoCliente: string;
    tipoProyecto: string;
    ubicacion: string;
    presupuesto: string;
    plazo: string;
    origen: string;
    mensaje: string;
    privacidadAntes: string;
    privacidadEnlace: string;
  };
  opciones: {
    tipoCliente: Opciones;
    tipoProyecto: Opciones<TipoProyecto>;
    presupuesto: Opciones;
    plazo: Opciones;
    origen: Opciones;
  };
  avisoPrivacidad: string;
  enviar: string;
  errores: Record<CodigoError, string>;
  gracias: string;
  avisoDemo: string;
  otroMensaje: string;
  mensajeConTipo: string;
  mensajeSinTipo: string;
}

export const textosContacto: Record<Idioma, TextosContacto> = {
  es: {
    titularAccesible: 'Hablemos',
    entradilla: 'Cuéntanos qué tienes en mente. Respondemos en dos días laborables.',
    formularioEtiqueta: 'Formulario de contacto',
    obligatorios: '* Campos obligatorios',
    obligatorioSr: '(obligatorio)',
    elige: 'Elige una opción',
    campos: {
      nombre: 'Nombre',
      apellidos: 'Apellidos',
      email: 'Email',
      telefono: 'Teléfono',
      tipoCliente: 'Tipo de cliente',
      tipoProyecto: 'Tipo de proyecto',
      ubicacion: 'Ubicación del proyecto',
      presupuesto: 'Presupuesto aproximado',
      plazo: 'Plazo deseado',
      origen: '¿Cómo nos conociste?',
      mensaje: 'Mensaje',
      privacidadAntes: 'Acepto la ',
      privacidadEnlace: 'política de privacidad',
    },
    opciones: {
      tipoCliente: [
        { valor: 'particular', etiqueta: 'Particular' },
        { valor: 'empresa', etiqueta: 'Empresa' },
        { valor: 'promotora', etiqueta: 'Promotora' },
        { valor: 'administracion', etiqueta: 'Administración' },
      ],
      tipoProyecto: [
        { valor: 'obra-nueva', etiqueta: 'Obra nueva' },
        { valor: 'reforma-integral', etiqueta: 'Reforma integral' },
        { valor: 'reforma-parcial', etiqueta: 'Reforma parcial' },
        { valor: 'rehabilitacion-fachada', etiqueta: 'Rehabilitación de fachada' },
        { valor: 'interiorismo', etiqueta: 'Interiorismo' },
        { valor: 'local-comercial', etiqueta: 'Local comercial' },
        { valor: 'otro', etiqueta: 'Otro' },
      ],
      presupuesto: [
        { valor: 'menos-50000', etiqueta: 'Menos de 50.000 €' },
        { valor: '50000-150000', etiqueta: '50.000-150.000 €' },
        { valor: '150000-500000', etiqueta: '150.000-500.000 €' },
        { valor: 'mas-500000', etiqueta: 'Más de 500.000 €' },
        { valor: 'no-lo-se', etiqueta: 'Aún no lo sé' },
      ],
      plazo: [
        { valor: 'lo-antes-posible', etiqueta: 'Lo antes posible' },
        { valor: '3-6-meses', etiqueta: 'En 3-6 meses' },
        { valor: '6-12-meses', etiqueta: 'En 6-12 meses' },
        { valor: 'sin-prisa', etiqueta: 'Sin prisa' },
      ],
      origen: [
        { valor: 'recomendacion', etiqueta: 'Recomendación' },
        { valor: 'buscador', etiqueta: 'Buscador' },
        { valor: 'redes-sociales', etiqueta: 'Redes sociales' },
        { valor: 'prensa', etiqueta: 'Prensa' },
        { valor: 'otro', etiqueta: 'Otro' },
      ],
    },
    avisoPrivacidad: 'Esta web es una demostración. Los formularios no envían ni guardan ningún dato.',
    enviar: 'Enviar mensaje',
    errores: {
      obligatorio: 'Este campo es obligatorio',
      minimo2: 'Escribe al menos 2 caracteres',
      email: 'Revisa el formato del email',
      telefono: 'Revisa el teléfono: 9 dígitos o formato internacional (+34...)',
      mensajeCorto: 'Cuéntanos un poco más (mínimo 20 caracteres)',
    },
    gracias: 'Gracias, {nombre}. Hemos recibido tu mensaje.',
    avisoDemo: 'Esto es una demo: no se ha enviado ni guardado ningún dato.',
    otroMensaje: 'Escribir otro mensaje',
    mensajeConTipo: 'He calculado un presupuesto orientativo de {rango} para {tipo}.',
    mensajeSinTipo: 'He calculado un presupuesto orientativo de {rango}.',
  },
  en: {
    titularAccesible: "Let's talk",
    entradilla: 'Tell us what you have in mind. We reply within two working days.',
    formularioEtiqueta: 'Contact form',
    obligatorios: '* Required fields',
    obligatorioSr: '(required)',
    elige: 'Choose an option',
    campos: {
      nombre: 'First name',
      apellidos: 'Last name',
      email: 'Email',
      telefono: 'Phone',
      tipoCliente: 'Client type',
      tipoProyecto: 'Project type',
      ubicacion: 'Project location',
      presupuesto: 'Approximate budget',
      plazo: 'Preferred timeline',
      origen: 'How did you hear about us?',
      mensaje: 'Message',
      privacidadAntes: 'I accept the ',
      privacidadEnlace: 'privacy policy',
    },
    opciones: {
      tipoCliente: [
        { valor: 'particular', etiqueta: 'Private individual' },
        { valor: 'empresa', etiqueta: 'Company' },
        { valor: 'promotora', etiqueta: 'Property developer' },
        { valor: 'administracion', etiqueta: 'Public authority' },
      ],
      tipoProyecto: [
        { valor: 'obra-nueva', etiqueta: 'New build' },
        { valor: 'reforma-integral', etiqueta: 'Full renovation' },
        { valor: 'reforma-parcial', etiqueta: 'Partial renovation' },
        { valor: 'rehabilitacion-fachada', etiqueta: 'Facade restoration' },
        { valor: 'interiorismo', etiqueta: 'Interior design' },
        { valor: 'local-comercial', etiqueta: 'Commercial premises' },
        { valor: 'otro', etiqueta: 'Other' },
      ],
      presupuesto: [
        { valor: 'menos-50000', etiqueta: 'Under €50,000' },
        { valor: '50000-150000', etiqueta: '€50,000-150,000' },
        { valor: '150000-500000', etiqueta: '€150,000-500,000' },
        { valor: 'mas-500000', etiqueta: 'Over €500,000' },
        { valor: 'no-lo-se', etiqueta: 'Not sure yet' },
      ],
      plazo: [
        { valor: 'lo-antes-posible', etiqueta: 'As soon as possible' },
        { valor: '3-6-meses', etiqueta: 'In 3-6 months' },
        { valor: '6-12-meses', etiqueta: 'In 6-12 months' },
        { valor: 'sin-prisa', etiqueta: 'No rush' },
      ],
      origen: [
        { valor: 'recomendacion', etiqueta: 'Recommendation' },
        { valor: 'buscador', etiqueta: 'Search engine' },
        { valor: 'redes-sociales', etiqueta: 'Social media' },
        { valor: 'prensa', etiqueta: 'Press' },
        { valor: 'otro', etiqueta: 'Other' },
      ],
    },
    avisoPrivacidad: 'This website is a demo. The forms do not send or store any data.',
    enviar: 'Send message',
    errores: {
      obligatorio: 'This field is required',
      minimo2: 'Please enter at least 2 characters',
      email: 'Please check the email format',
      telefono: 'Please check the phone number: 9 digits or international format (+34...)',
      mensajeCorto: 'Tell us a little more (at least 20 characters)',
    },
    gracias: 'Thank you, {nombre}. We have received your message.',
    avisoDemo: 'This is a demo: no data has been sent or stored.',
    otroMensaje: 'Write another message',
    mensajeConTipo: "I've calculated an approximate estimate of {rango} for {tipo}.",
    mensajeSinTipo: "I've calculated an approximate estimate of {rango}.",
  },
};

/** Etiquetas del tipo de proyecto en los dos idiomas (para aceptar el texto en el query param). */
export const etiquetasTipoTodas = (['es', 'en'] as const).map((i) =>
  Object.fromEntries(textosContacto[i].opciones.tipoProyecto.map((o) => [o.valor, o.etiqueta])),
) as Array<Partial<Record<TipoProyecto, string>>>;
