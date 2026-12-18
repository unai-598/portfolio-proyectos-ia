// Textos fijos del chat Caliu, copiados tal cual de CONTENIDO.md (sección 9).
// Las respuestas las escribe la IA; todo lo demás sale de aquí, en el idioma de la página.
import type { Idioma } from './rutas'

const es = {
  boton: 'Abrir el chat con Caliu',
  titulo: 'Caliu',
  subtitulo: 'Asistente de Can Olvenda',
  cerrar: 'Cerrar el chat',
  aviso:
    'Caliu es un asistente de IA ficticio. Sus mensajes se procesan con OpenAI y se guardan 30 días como máximo. No escriba datos sensibles. [Privacidad](/privacidad/)',
  saludo:
    'Buenas, soy Caliu. Puedo ayudarle con la carta, el horario, los alérgenos, cómo llegar o una reserva. ¿En qué le ayudo?',
  sugerencias: ['Reservar mesa', '¿Qué horario tienen?', 'Ver alérgenos'],
  marcador: 'Escriba su mensaje',
  campo: 'Mensaje para Caliu',
  contador: '{n}/500',
  enviar: 'Enviar mensaje',
  escribiendo: 'Caliu está escribiendo',
  nombres: { usuario: 'Usted', caliu: 'Caliu' },
  nueva: 'Empezar de nuevo',
  pasos: {
    indicador: 'Reserva · paso {n} de 3',
    nombres: ['Día y hora', 'Comensales', 'Nombre'],
  },
  tarjeta: {
    titulo: 'Su reserva',
    rotulos: { comensales: 'Comensales', dia: 'Día', hora: 'Hora', nombre: 'Nombre' },
    avisoDemo: 'Demo: no se ha guardado ninguna reserva.',
    calendario: 'Añadir al calendario',
    cambiar: 'Cambiar reserva',
    pregunta: '¿Qué quiere cambiar?',
    opciones: ['Día y hora', 'Comensales', 'Nombre'],
  },
  ics: {
    titulo: 'Mesa en Can Olvenda ({n} comensales)',
    lugar: 'Passatge d\'Olvenda, Sarrià-Sant Gervasi, Barcelona',
    descripcion: 'Reserva de demostración a nombre de {nombre}. Can Olvenda es un restaurante ficticio.',
    archivo: 'reserva-can-olvenda.ics',
  },
  errores: {
    vacio: 'Escriba un mensaje antes de enviarlo.',
    largo: 'El mensaje puede tener 500 caracteres como máximo.',
    conversacion: 'Hemos llegado al máximo de mensajes de esta conversación. Puede empezar una nueva o escribirnos desde Contacto.',
    limite: 'Caliu ha recibido muchos mensajes en poco tiempo. Vuelva a intentarlo en 1 hora o escríbanos desde Contacto.',
    conexion: 'No hay conexión. Revise su red y vuelva a enviar el mensaje.',
    servidor: 'Caliu no puede responder ahora. Vuelva a intentarlo en unos minutos o escríbanos desde Contacto.',
    reintentar: 'Reintentar',
  },
}

export type TextosCaliu = typeof es

const ca: TextosCaliu = {
  boton: 'Obrir el xat amb Caliu',
  titulo: 'Caliu',
  subtitulo: 'Assistent de Can Olvenda',
  cerrar: 'Tancar el xat',
  aviso:
    "Caliu és un assistent d'IA fictici. Els seus missatges es processen amb OpenAI i es desen 30 dies com a màxim. No hi escrigui dades sensibles. [Privacitat](/ca/privacitat/)",
  saludo:
    "Bon dia, sóc Caliu. El puc ajudar amb la carta, l'horari, els al·lèrgens, com arribar-hi o una reserva. En què el puc ajudar?",
  sugerencias: ['Reservar taula', 'Quin horari tenen?', 'Veure al·lèrgens'],
  marcador: 'Escrigui el seu missatge',
  campo: 'Missatge per a Caliu',
  contador: '{n}/500',
  enviar: 'Enviar el missatge',
  escribiendo: 'Caliu està escrivint',
  nombres: { usuario: 'Vostè', caliu: 'Caliu' },
  nueva: 'Començar de nou',
  pasos: {
    indicador: 'Reserva · pas {n} de 3',
    nombres: ['Dia i hora', 'Comensals', 'Nom'],
  },
  tarjeta: {
    titulo: 'La seva reserva',
    rotulos: { comensales: 'Comensals', dia: 'Dia', hora: 'Hora', nombre: 'Nom' },
    avisoDemo: "Demo: no s'ha desat cap reserva.",
    calendario: 'Afegir al calendari',
    cambiar: 'Canviar la reserva',
    pregunta: 'Què vol canviar?',
    opciones: ['Dia i hora', 'Comensals', 'Nom'],
  },
  ics: {
    titulo: 'Taula a Can Olvenda ({n} comensals)',
    lugar: "Passatge d'Olvenda, Sarrià-Sant Gervasi, Barcelona",
    descripcion: 'Reserva de demostració a nom de {nombre}. Can Olvenda és un restaurant fictici.',
    archivo: 'reserva-can-olvenda.ics',
  },
  errores: {
    vacio: "Escrigui un missatge abans d'enviar-lo.",
    largo: 'El missatge pot tenir 500 caràcters com a màxim.',
    conversacion: "Hem arribat al màxim de missatges d'aquesta conversa. Pot començar-ne una de nova o escriure'ns des de Contacte.",
    limite: "Caliu ha rebut molts missatges en poc temps. Torni-ho a provar d'aquí a 1 hora o escrigui'ns des de Contacte.",
    conexion: 'No hi ha connexió. Revisi la xarxa i torni a enviar el missatge.',
    servidor: "Caliu no pot respondre ara. Torni-ho a provar d'aquí a uns minuts o escrigui'ns des de Contacte.",
    reintentar: "Tornar-ho a provar",
  },
}

const en: TextosCaliu = {
  boton: 'Open chat with Caliu',
  titulo: 'Caliu',
  subtitulo: "Can Olvenda's assistant",
  cerrar: 'Close chat',
  aviso:
    'Caliu is a fictional AI assistant. Your messages are processed by OpenAI and kept for 30 days at most. Please do not share sensitive information. [Privacy](/en/privacy/)',
  saludo:
    'Hello, I am Caliu. I can help you with the menu, opening hours, allergens, directions or a booking. How may I help you?',
  sugerencias: ['Book a table', 'What are your hours?', 'See allergens'],
  marcador: 'Type your message',
  campo: 'Message to Caliu',
  contador: '{n}/500',
  enviar: 'Send message',
  escribiendo: 'Caliu is typing',
  nombres: { usuario: 'You', caliu: 'Caliu' },
  nueva: 'Start again',
  pasos: {
    indicador: 'Booking · step {n} of 3',
    nombres: ['Date and time', 'Guests', 'Name'],
  },
  tarjeta: {
    titulo: 'Your booking',
    rotulos: { comensales: 'Guests', dia: 'Date', hora: 'Time', nombre: 'Name' },
    avisoDemo: 'Demo: no booking has been stored.',
    calendario: 'Add to calendar',
    cambiar: 'Change booking',
    pregunta: 'What would you like to change?',
    opciones: ['Date and time', 'Guests', 'Name'],
  },
  ics: {
    titulo: 'Table at Can Olvenda ({n} guests)',
    lugar: "Passatge d'Olvenda, Sarrià-Sant Gervasi, Barcelona",
    descripcion: 'Demo booking under the name {nombre}. Can Olvenda is a fictional restaurant.',
    archivo: 'booking-can-olvenda.ics',
  },
  errores: {
    vacio: 'Please type a message before sending it.',
    largo: 'Messages can be 500 characters at most.',
    conversacion: 'This conversation has reached its message limit. You can start a new one or write to us from the Contact page.',
    limite: 'Caliu has received many messages in a short time. Please try again in 1 hour or write to us from the Contact page.',
    conexion: 'No connection. Please check your network and send the message again.',
    servidor: 'Caliu cannot reply right now. Please try again in a few minutes or write to us from the Contact page.',
    reintentar: 'Try again',
  },
}

export const caliu: Record<Idioma, TextosCaliu> = { es, ca, en }
