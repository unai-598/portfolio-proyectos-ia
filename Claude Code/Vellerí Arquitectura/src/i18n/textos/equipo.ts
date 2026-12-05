/** Textos de la página de Equipo (CONTENIDO §6), en ES y EN. */
import type { Idioma } from '@/i18n/rutas';

export const textosEquipo: Record<Idioma, {
  titularAccesible: string;
  entradilla: string;
  listaEtiqueta: string;
  cierreTitulo: string;
  /** Con {email}, que se sustituye por el enlace. */
  cierreTexto: string;
}> = {
  es: {
    titularAccesible: 'Equipo',
    entradilla: 'Cuatro personas y una mesa grande donde comemos juntos los viernes.',
    listaEtiqueta: 'Personas del estudio',
    cierreTitulo: '¿Quieres trabajar con nosotros?',
    cierreTexto: 'Escríbenos a {email} con tu portfolio.',
  },
  en: {
    titularAccesible: 'Team',
    entradilla: 'Four people and a big table where we have lunch together on Fridays.',
    listaEtiqueta: 'People at the studio',
    cierreTitulo: 'Would you like to work with us?',
    cierreTexto: 'Send your portfolio to {email}.',
  },
};
