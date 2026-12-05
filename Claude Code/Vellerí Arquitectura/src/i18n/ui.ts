/**
 * Textos de interfaz compartidos, por idioma.
 * Los textos propios de cada página (home, sobre nosotros, presupuesto...) los
 * añade cada página en este mismo diccionario o en su propio módulo, con las
 * dos versiones (es y en) siempre a la par.
 *
 * Uso:
 *   const t = traducir(idioma);
 *   t('nav.proyectos')                    -> 'Proyectos'
 *   t('filtro.resultados', { n: 2 })      -> '2 resultados'
 */
import type { Idioma } from './rutas';

export const ui = {
  es: {
    // Datos del estudio (CONTENIDO §2)
    'estudio.nombre': 'Vellerí Arquitectura',
    'estudio.descripcion': 'Estudio de arquitectura',
    'estudio.ciudad': 'Barcelona, desde 2004',

    // Navegación (CONTENIDO §3 y §9)
    'nav.etiqueta': 'Navegación principal',
    'nav.inicio': 'Inicio',
    'nav.sobre': 'Sobre nosotros',
    'nav.equipo': 'Equipo',
    'nav.proyectos': 'Proyectos',
    'nav.premios': 'Premios',
    'nav.contacto': 'Contacto',
    'nav.presupuesto': 'Presupuesto',
    'nav.cta': 'Calcula tu presupuesto',
    'nav.menu': 'Menú',
    'nav.cerrar': 'Cerrar',
    'nav.saltar': 'Saltar al contenido',
    'nav.logo': 'Vellerí Arquitectura, ir al inicio',

    // Selector de idioma
    'idioma.etiqueta': 'Idioma',
    'idioma.cambiar': 'Cambiar idioma',
    'idioma.es': 'Español',
    'idioma.en': 'English',

    // Pie (CONTENIDO §9)
    'pie.pregunta': '¿Tienes un proyecto en mente?',
    'pie.pide': 'Pide presupuesto',
    'pie.direccion': 'c/ de Pere IV, Poblenou, Barcelona',
    'pie.copyright': '© 2026 Vellerí Arquitectura',
    'pie.aviso': 'Estudio ficticio creado como proyecto de portfolio. Nombres, proyectos y datos son inventados.',
    'pie.legal': 'Aviso legal',
    'pie.privacidad': 'Privacidad',
    'pie.cookies': 'Cookies',
    'pie.etiquetaNav': 'Navegación del pie',
    'pie.etiquetaLegal': 'Información legal',

    // Contacto del estudio (CONTENIDO §2)
    'contacto.direccion.etiqueta': 'Dirección',
    'contacto.direccion': 'c/ de Pere IV, Poblenou · 08005 Barcelona',
    'contacto.horario.etiqueta': 'Horario',
    'contacto.horario': 'Lunes a jueves 9:00-18:30 · Viernes 9:00-15:00 · Visitas con cita previa',
    'contacto.telefono.etiqueta': 'Teléfono',
    'contacto.emailGeneral.etiqueta': 'Email general',
    'contacto.emailPresupuestos.etiqueta': 'Presupuestos',
    'contacto.emailPrensa.etiqueta': 'Prensa y empleo',

    // Categorías de proyecto (CONTENIDO §5)
    'categoria.todos': 'Todos',
    'categoria.vivienda': 'Vivienda',
    'categoria.rehabilitacion': 'Rehabilitación',
    'categoria.interiorismo': 'Interiorismo',
    'categoria.equipamiento': 'Equipamiento',
    'categoria.hosteleria': 'Hostelería',

    // Departamentos del equipo (CONTENIDO §6)
    'departamento.direccion': 'Dirección',
    'departamento.interiorismo': 'Interiorismo',
    'departamento.direccion-obra': 'Dirección de obra',

    // Filtro en texto (genérico)
    'filtro.etiqueta': 'Filtrar',
    'filtro.resultados.uno': '{n} resultado',
    'filtro.resultados.varios': '{n} resultados',
    'filtro.proyectos.etiqueta': 'Filtrar proyectos por categoría',
    'filtro.proyectos.uno': '{n} proyecto',
    'filtro.proyectos.varios': '{n} proyectos',
    'filtro.proyectos.vacio': 'No hay proyectos en esta categoría',
    'filtro.equipo.etiqueta': 'Filtrar el equipo por departamento',
    'filtro.equipo.uno': '{n} persona',
    'filtro.equipo.varios': '{n} personas',
    'filtro.equipo.vacio': 'No hay nadie en este departamento',

    // Ficha técnica (CONTENIDO §5)
    'ficha.titulo': 'Ficha técnica',
    'ficha.ubicacion': 'Ubicación',
    'ficha.anio': 'Año',
    'ficha.superficie': 'Superficie',
    'ficha.cliente': 'Cliente',
    'ficha.intervencion': 'Intervención',
    'ficha.estado': 'Estado',
    'ficha.presupuesto': 'Presupuesto de obra',
    'ficha.duracion': 'Duración',
    'ficha.equipo': 'Equipo',
    'ficha.colaboradores': 'Colaboradores',
    'ficha.fotografia': 'Fotografía',
    'ficha.introduccion': 'Introducción',
    'ficha.reto': 'El reto',
    'ficha.solucion': 'La solución',
    'ficha.galeria': 'Galería',
    'ficha.materiales': 'Materiales',
    'ficha.sostenibilidad': 'Sostenibilidad',
    'ficha.plano': 'Plano',
    'ficha.cita': 'Cita',
    'ficha.reconocimientos': 'Reconocimientos',
    'ficha.anterior': 'Proyecto anterior',
    'ficha.siguiente': 'Proyecto siguiente',
    'ficha.cta.pregunta': '¿Tienes un proyecto parecido en mente?',
    'ficha.cta.boton': 'Calcula tu presupuesto',

    // Interfaz de Proyectos (CONTENIDO §5)
    'proyectos.vista.etiqueta': 'Vista',
    'proyectos.vista.rejilla': 'Rejilla',
    'proyectos.vista.lista': 'Lista',
    'proyectos.col.proyecto': 'Proyecto',
    'proyectos.col.categoria': 'Categoría',
    'proyectos.col.ubicacion': 'Ubicación',
    'proyectos.col.anio': 'Año',
    'proyectos.col.m2': 'm²',
    'proyectos.mapa.titulo': 'Mapa de obras',
    'proyectos.mapa.entradilla': 'Casi todo lo que hemos construido está a menos de dos horas del taller.',
    'proyectos.relacionados': 'Otros proyectos',
    'proyectos.antes': 'Antes',
    'proyectos.despues': 'Después',
    'proyectos.comparar': 'Arrastra para comparar el estado original con el resultado',
    'proyectos.verProyecto': 'Ver proyecto',
    'proyectos.verTodos': 'Ver todos los proyectos',

    // Imágenes
    'imagen.pendiente': 'Imagen pendiente',

    // Acciones genéricas
    'accion.volver': 'Volver',
    'accion.cerrar': 'Cerrar',
    'accion.anterior': 'Anterior',
    'accion.siguiente': 'Siguiente',

    // 404
    '404.titulo': 'Página no encontrada',
    '404.texto': 'La dirección no existe o el proyecto ya no está publicado.',
    '404.proyectos': 'Ver los proyectos',
    '404.inicio': 'Volver al inicio',

    // Metadatos por página (título y descripción)
    'meta.inicio.titulo': 'Vellerí Arquitectura · Estudio de arquitectura en Barcelona',
    'meta.inicio.descripcion': 'Estudio de arquitectura en el Poblenou, Barcelona, desde 2004. Vivienda, rehabilitación, interiorismo, equipamientos y hostelería.',
    'meta.proyectos.titulo': 'Proyectos',
    'meta.proyectos.descripcion': 'Ocho obras construidas en Catalunya: vivienda, rehabilitación, interiorismo, equipamiento y hostelería.',
    'meta.sobre.titulo': 'Sobre nosotros',
    'meta.sobre.descripcion': 'Veinte años en el mismo taller del Poblenou. Cómo trabajamos y la historia del estudio.',
    'meta.equipo.titulo': 'Equipo',
    'meta.equipo.descripcion': 'Cuatro personas y una mesa grande donde comemos juntos los viernes.',
    'meta.premios.titulo': 'Premios',
    'meta.premios.descripcion': 'Premios, menciones y publicaciones de las obras de Vellerí Arquitectura.',
    'meta.presupuesto.titulo': 'Calcula tu presupuesto',
    'meta.presupuesto.descripcion': 'Responde unas preguntas y obtén una cifra orientativa de tu obra en dos minutos.',
    'meta.contacto.titulo': 'Contacto',
    'meta.contacto.descripcion': 'Cuéntanos qué tienes en mente. Respondemos en dos días laborables.',
    'meta.avisoLegal.titulo': 'Aviso legal',
    'meta.avisoLegal.descripcion': 'Aviso legal de esta web de demostración: Vellerí Arquitectura es un estudio ficticio.',
    'meta.privacidad.titulo': 'Privacidad',
    'meta.privacidad.descripcion': 'Esta web no recoge ni guarda ningún dato personal.',
    'meta.cookies.titulo': 'Cookies',
    'meta.cookies.descripcion': 'Esta web no usa cookies.',
    'meta.404.titulo': 'Página no encontrada',
    'meta.404.descripcion': 'La página que buscas no existe.',
  },

  en: {
    'estudio.nombre': 'Vellerí Arquitectura',
    'estudio.descripcion': 'Architecture studio',
    'estudio.ciudad': 'Barcelona, since 2004',

    'nav.etiqueta': 'Main navigation',
    'nav.inicio': 'Home',
    'nav.sobre': 'About us',
    'nav.equipo': 'Team',
    'nav.proyectos': 'Projects',
    'nav.premios': 'Awards',
    'nav.contacto': 'Contact',
    'nav.presupuesto': 'Estimate',
    'nav.cta': 'Get your estimate',
    'nav.menu': 'Menu',
    'nav.cerrar': 'Close',
    'nav.saltar': 'Skip to content',
    'nav.logo': 'Vellerí Arquitectura, go to home page',

    'idioma.etiqueta': 'Language',
    'idioma.cambiar': 'Change language',
    'idioma.es': 'Español',
    'idioma.en': 'English',

    'pie.pregunta': 'Have a project in mind?',
    'pie.pide': 'Request an estimate',
    'pie.direccion': 'c/ de Pere IV, Poblenou, Barcelona',
    'pie.copyright': '© 2026 Vellerí Arquitectura',
    'pie.aviso': 'A fictional studio created as a portfolio project. All names, projects and data are made up.',
    'pie.legal': 'Legal notice',
    'pie.privacidad': 'Privacy',
    'pie.cookies': 'Cookies',
    'pie.etiquetaNav': 'Footer navigation',
    'pie.etiquetaLegal': 'Legal information',

    'contacto.direccion.etiqueta': 'Address',
    'contacto.direccion': 'c/ de Pere IV, Poblenou · 08005 Barcelona',
    'contacto.horario.etiqueta': 'Opening hours',
    'contacto.horario': 'Monday to Thursday 9:00-18:30 · Friday 9:00-15:00 · Visits by appointment',
    'contacto.telefono.etiqueta': 'Phone',
    'contacto.emailGeneral.etiqueta': 'General enquiries',
    'contacto.emailPresupuestos.etiqueta': 'Estimates',
    'contacto.emailPrensa.etiqueta': 'Press and jobs',

    'categoria.todos': 'All',
    'categoria.vivienda': 'Housing',
    'categoria.rehabilitacion': 'Restoration',
    'categoria.interiorismo': 'Interiors',
    'categoria.equipamiento': 'Public buildings',
    'categoria.hosteleria': 'Hospitality',

    'departamento.direccion': 'Management',
    'departamento.interiorismo': 'Interiors',
    'departamento.direccion-obra': 'Site management',

    'filtro.etiqueta': 'Filter',
    'filtro.resultados.uno': '{n} result',
    'filtro.resultados.varios': '{n} results',
    'filtro.proyectos.etiqueta': 'Filter projects by category',
    'filtro.proyectos.uno': '{n} project',
    'filtro.proyectos.varios': '{n} projects',
    'filtro.proyectos.vacio': 'There are no projects in this category',
    'filtro.equipo.etiqueta': 'Filter the team by department',
    'filtro.equipo.uno': '{n} person',
    'filtro.equipo.varios': '{n} people',
    'filtro.equipo.vacio': 'There is nobody in this department',

    'ficha.titulo': 'Project data',
    'ficha.ubicacion': 'Location',
    'ficha.anio': 'Year',
    'ficha.superficie': 'Floor area',
    'ficha.cliente': 'Client',
    'ficha.intervencion': 'Scope',
    'ficha.estado': 'Status',
    'ficha.presupuesto': 'Construction budget',
    'ficha.duracion': 'Duration',
    'ficha.equipo': 'Team',
    'ficha.colaboradores': 'Collaborators',
    'ficha.fotografia': 'Photography',
    'ficha.introduccion': 'Introduction',
    'ficha.reto': 'The challenge',
    'ficha.solucion': 'The solution',
    'ficha.galeria': 'Gallery',
    'ficha.materiales': 'Materials',
    'ficha.sostenibilidad': 'Sustainability',
    'ficha.plano': 'Drawing',
    'ficha.cita': 'Quote',
    'ficha.reconocimientos': 'Recognition',
    'ficha.anterior': 'Previous project',
    'ficha.siguiente': 'Next project',
    'ficha.cta.pregunta': 'Have a similar project in mind?',
    'ficha.cta.boton': 'Get your estimate',

    'proyectos.vista.etiqueta': 'View',
    'proyectos.vista.rejilla': 'Grid',
    'proyectos.vista.lista': 'List',
    'proyectos.col.proyecto': 'Project',
    'proyectos.col.categoria': 'Category',
    'proyectos.col.ubicacion': 'Location',
    'proyectos.col.anio': 'Year',
    'proyectos.col.m2': 'm²',
    'proyectos.mapa.titulo': 'Map of our work',
    'proyectos.mapa.entradilla': 'Almost everything we have built is less than two hours from the studio.',
    'proyectos.relacionados': 'More projects',
    'proyectos.antes': 'Before',
    'proyectos.despues': 'After',
    'proyectos.comparar': 'Drag to compare the original state with the result',
    'proyectos.verProyecto': 'View project',
    'proyectos.verTodos': 'View all projects',

    'imagen.pendiente': 'Image pending',

    'accion.volver': 'Back',
    'accion.cerrar': 'Close',
    'accion.anterior': 'Previous',
    'accion.siguiente': 'Next',

    '404.titulo': 'Page not found',
    '404.texto': 'This address does not exist or the project is no longer published.',
    '404.proyectos': 'See the projects',
    '404.inicio': 'Back to home',

    'meta.inicio.titulo': 'Vellerí Arquitectura · Architecture studio in Barcelona',
    'meta.inicio.descripcion': 'Architecture studio in Poblenou, Barcelona, since 2004. Housing, restoration, interiors, public buildings and hospitality.',
    'meta.proyectos.titulo': 'Projects',
    'meta.proyectos.descripcion': 'Eight completed buildings in Catalonia: housing, restoration, interiors, public buildings and hospitality.',
    'meta.sobre.titulo': 'About us',
    'meta.sobre.descripcion': 'Twenty years in the same Poblenou workshop. How we work and the story of the studio.',
    'meta.equipo.titulo': 'Team',
    'meta.equipo.descripcion': 'Four people and a big table where we have lunch together on Fridays.',
    'meta.premios.titulo': 'Awards',
    'meta.premios.descripcion': 'Awards, mentions and publications featuring the work of Vellerí Arquitectura.',
    'meta.presupuesto.titulo': 'Get your estimate',
    'meta.presupuesto.descripcion': 'Answer a few questions and get a rough figure for your project in two minutes.',
    'meta.contacto.titulo': 'Contact',
    'meta.contacto.descripcion': 'Tell us what you have in mind. We reply within two working days.',
    'meta.avisoLegal.titulo': 'Legal notice',
    'meta.avisoLegal.descripcion': 'Legal notice for this demo website: Vellerí Arquitectura is a fictional studio.',
    'meta.privacidad.titulo': 'Privacy',
    'meta.privacidad.descripcion': 'This website does not collect or store any personal data.',
    'meta.cookies.titulo': 'Cookies',
    'meta.cookies.descripcion': 'This website does not use cookies.',
    'meta.404.titulo': 'Page not found',
    'meta.404.descripcion': 'The page you are looking for does not exist.',
  },
} as const;

export type ClaveUI = keyof (typeof ui)['es'];

// Garantiza en compilación que el inglés tiene exactamente las mismas claves.
const _mismasClaves: Record<ClaveUI, string> = ui.en;
void _mismasClaves;

/** Devuelve la función de traducción para un idioma. Admite variables {n}, {nombre}... */
export function traducir(idioma: Idioma) {
  return function t(clave: ClaveUI, variables?: Record<string, string | number>): string {
    let texto: string = ui[idioma][clave] ?? ui.es[clave];
    if (variables) {
      for (const [k, v] of Object.entries(variables)) texto = texto.replaceAll(`{${k}}`, String(v));
    }
    return texto;
  };
}
