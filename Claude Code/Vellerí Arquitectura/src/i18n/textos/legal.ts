/**
 * Textos de las páginas legales (CONTENIDO §11), en ES y EN.
 * No se inventan datos fiscales, registrales ni de colegiación: el estudio es ficticio.
 */
import type { Idioma } from '@/i18n/rutas';

export type PaginaLegal = 'avisoLegal' | 'privacidad' | 'cookies';

export interface Apartado {
  titulo: string;
  texto: string;
}

export interface TextosLegal {
  titulo: string;
  apartados: Apartado[];
  /** Nota final opcional («Última actualización: ...»). */
  nota?: { titulo: string; texto: string };
}

export const textosLegal: Record<Idioma, Record<PaginaLegal, TextosLegal>> = {
  es: {
    avisoLegal: {
      titulo: 'Aviso legal',
      apartados: [
        {
          titulo: 'Quién está detrás de esta web.',
          texto:
            'Vellerí Arquitectura es un estudio ficticio. Esta web es un proyecto de portfolio creado para mostrar diseño y desarrollo web. No hay ninguna empresa, sociedad ni profesional colegiado detrás, y no se ofrece ningún servicio real.',
        },
        {
          titulo: 'Contenidos.',
          texto:
            'Los nombres, proyectos, personas, clientes, premios, publicaciones, cifras y datos de contacto son inventados. Cualquier parecido con la realidad es casual. Los barrios y municipios se citan solo como ubicación general.',
        },
        {
          titulo: 'Imágenes.',
          texto: 'Las imágenes se han creado para esta demo y no muestran obras ni personas reales.',
        },
        {
          titulo: 'Responsabilidad.',
          texto:
            'El presupuesto de la web es un ejercicio de cálculo y no sirve como referencia de precios reales. Para una obra de verdad, consulta a un profesional colegiado.',
        },
      ],
    },
    privacidad: {
      titulo: 'Privacidad',
      apartados: [
        {
          titulo: 'Qué datos recogemos.',
          texto:
            'Ninguno. Los formularios de contacto y de presupuesto funcionan solo en tu navegador: no se envían a ningún servidor ni se guardan en ninguna base de datos.',
        },
        {
          titulo: 'Qué pasa al enviar el formulario.',
          texto:
            'Ves un mensaje de confirmación, pero no sale nada de tu dispositivo. Si cierras o recargas la página, lo que escribiste desaparece.',
        },
        {
          titulo: 'Servicios de terceros.',
          texto: 'La web no usa analítica, mapas externos, redes sociales ni fuentes alojadas en otros servidores.',
        },
        {
          titulo: 'Tus derechos.',
          texto: 'Como no tratamos datos personales, no hay nada que consultar, corregir ni borrar.',
        },
      ],
    },
    cookies: {
      titulo: 'Cookies',
      apartados: [
        {
          titulo: 'Esta web no usa cookies.',
          texto:
            'Ni propias ni de terceros, ni técnicas ni de análisis o publicidad. Por eso no verás ningún aviso para aceptarlas.',
        },
        {
          titulo: 'Enlaces que se pueden compartir.',
          texto:
            'Algunas opciones, como la vista de Proyectos o el resultado del presupuesto, se guardan en la propia dirección de la página (lo que va detrás del «?»). Eso no es una cookie: no se queda en tu navegador y solo la ve quien recibe el enlace.',
        },
      ],
      nota: { titulo: 'Última actualización:', texto: 'diciembre de 2026.' },
    },
  },
  en: {
    avisoLegal: {
      titulo: 'Legal notice',
      apartados: [
        {
          titulo: 'Who is behind this website.',
          texto:
            'Vellerí Arquitectura is a fictional studio. This website is a portfolio project created to showcase web design and development. There is no company, partnership or registered architect behind it, and no real service is offered.',
        },
        {
          titulo: 'Content.',
          texto:
            'The names, projects, people, clients, awards, publications, figures and contact details are made up. Any resemblance to reality is coincidental. Neighbourhoods and towns are mentioned only as a general location.',
        },
        {
          titulo: 'Images.',
          texto: 'The images were created for this demo and do not show real buildings or real people.',
        },
        {
          titulo: 'Liability.',
          texto:
            'The estimate on this website is a calculation exercise and cannot be used as a reference for real prices. For an actual building project, consult a registered professional.',
        },
      ],
    },
    privacidad: {
      titulo: 'Privacy',
      apartados: [
        {
          titulo: 'What data we collect.',
          texto:
            'None. The contact and estimate forms work only in your browser: nothing is sent to a server or stored in a database.',
        },
        {
          titulo: 'What happens when you send the form.',
          texto:
            'You see a confirmation message, but nothing leaves your device. If you close or reload the page, whatever you typed is gone.',
        },
        {
          titulo: 'Third-party services.',
          texto: 'This website does not use analytics, external maps, social networks or fonts hosted on other servers.',
        },
        {
          titulo: 'Your rights.',
          texto: 'Since we do not process any personal data, there is nothing to access, correct or delete.',
        },
      ],
    },
    cookies: {
      titulo: 'Cookies',
      apartados: [
        {
          titulo: 'This website does not use cookies.',
          texto:
            'No first-party or third-party cookies, and no technical, analytics or advertising cookies either. That is why you will not see any banner asking you to accept them.',
        },
        {
          titulo: 'Shareable links.',
          texto:
            'Some options, such as the Projects view or the estimate result, are saved in the page address itself (the part after the “?”). That is not a cookie: it does not stay in your browser and only the person who receives the link can see it.',
        },
      ],
      nota: { titulo: 'Last updated:', texto: 'December 2026.' },
    },
  },
};
