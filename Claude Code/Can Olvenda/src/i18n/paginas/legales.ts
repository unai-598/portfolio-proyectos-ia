// Páginas legales (aviso legal, privacidad y cookies), iguales a CONTENIDO.md, sección 11.
// Borrador de `legal-web`. Si cambia lo que hace la web (chat, formularios, servicios externos),
// hay que volver a usar esa skill y actualizar LEGAL-NOTAS.md.
// {responsable} y {correo} salen de RESPONSABLE (src/data/negocio.ts), que los lee de .env.
import type { Idioma } from '../rutas'

export type PaginaLegal = 'avisoLegal' | 'privacidad' | 'cookies'
export interface TextoLegal {
  descripcion: string
  entradilla: string
  apartados: { titulo: string; parrafos: string[] }[]
}
export interface TextosLegales {
  actualizado: string
  /** Nota junto a los formularios de Reservas y Contacto. */
  notaFormulario: string
  avisoLegal: TextoLegal
  privacidad: TextoLegal
  cookies: TextoLegal
}

const es: TextosLegales = {
  actualizado: 'Última actualización: diciembre de 2026.',
  notaFormulario: 'Esta web es una demostración: este formulario no envía ni guarda ningún dato.',
  avisoLegal: {
    descripcion: 'Can Olvenda es un restaurante ficticio. Quién está detrás de esta web y qué contenidos son inventados.',
    entradilla: 'Can Olvenda no existe. Esta web es una demostración de diseño y desarrollo web.',
    apartados: [
      {
        titulo: 'Quién está detrás de esta web',
        parrafos: [
          'Can Olvenda es un restaurante ficticio, creado para un proyecto de portfolio. No hay ningún restaurante ni empresa detrás, y por eso no verá aquí un NIF ni datos de un registro mercantil.',
          'La persona responsable del proyecto figura en la página de [privacidad](/privacidad/).',
        ],
      },
      {
        titulo: 'Reservas y consultas',
        parrafos: [
          'Las reservas y las consultas son simuladas. Aunque vea una confirmación, nadie le espera en ninguna mesa y nadie recibirá su mensaje. Tampoco se cobra nada.',
          'La dirección, el teléfono y los correos de Can Olvenda son inventados. No los use para ponerse en contacto.',
        ],
      },
      {
        titulo: 'Contenidos',
        parrafos: [
          'La historia de la casa, el equipo, las opiniones, los platos, los vinos y los precios son inventados. Cualquier parecido con personas o negocios reales es casual. El barrio, la estación de Sarrià y las líneas de tren se citan solo para situar la historia.',
          'Las fotos se han hecho con inteligencia artificial. No muestran personas, platos ni lugares reales.',
        ],
      },
      {
        titulo: 'Alérgenos',
        parrafos: [
          'Los alérgenos de la carta corresponden a platos que no existen. No los use para decidir qué puede comer en otro sitio.',
        ],
      },
      {
        titulo: 'Caliu, el asistente de chat',
        parrafos: [
          'Caliu no es una persona: sus respuestas las escribe un programa de inteligencia artificial y pueden tener errores. No las tome como consejo médico ni como información sobre un restaurante real.',
          'Qué ocurre con los mensajes que le escribe se explica en la página de [privacidad](/privacidad/).',
        ],
      },
    ],
  },
  privacidad: {
    descripcion: 'Qué datos trata esta web de demostración: los formularios no envían nada; el chat Caliu sí guarda los mensajes.',
    entradilla: 'Los formularios no envían nada. El chat Caliu sí guarda lo que usted escribe. Aquí se explica cómo.',
    apartados: [
      {
        titulo: 'Quién responde de sus datos',
        parrafos: [
          'Responsable: {responsable}. Correo de contacto: {correo}.',
          'Can Olvenda es un restaurante ficticio. Quien responde de los datos es la persona que ha creado esta web.',
        ],
      },
      {
        titulo: 'Formularios de reserva y de consulta',
        parrafos: [
          'Funcionan solo en su navegador. Lo que escribe en ellos no se envía a ningún servidor ni se guarda en ninguna base de datos.',
        ],
      },
      {
        titulo: 'Qué guarda el chat Caliu',
        parrafos: [
          'Al enviar un mensaje a Caliu se guardan el texto de sus mensajes, las respuestas, el idioma de la página y la fecha. Si en el chat pide una mesa, el nombre, el día, la hora y los comensales quedan escritos en la conversación, aunque no se haga ninguna reserva.',
          'También se guarda un código calculado a partir de su dirección IP. Sirve para contar cuántos mensajes llegan desde una misma conexión. La dirección IP no se guarda en esa base de datos.',
          'Usar el chat es voluntario y puede ver el resto de la web sin él. No escriba datos de salud, como una alergia, ni datos de otras personas.',
        ],
      },
      {
        titulo: 'Para qué y con qué base legal',
        parrafos: [
          'Los mensajes se usan para responderle y seguir el hilo de la conversación. El código de la IP se usa para evitar abusos y limitar el gasto del servicio. No se usan para publicidad ni para crear perfiles, y no se toman decisiones automáticas que le afecten.',
          'La base legal es el interés legítimo (artículo 6.1.f del Reglamento General de Protección de Datos) en atender a quien decide escribir al chat y en proteger el servicio. Puede oponerse en cualquier momento.',
        ],
      },
      {
        titulo: 'Cuánto tiempo se guardan',
        parrafos: [
          'Las conversaciones y el código de la IP se borran solos a los 30 días de empezar la conversación. El botón «Empezar de nuevo» borra la conversación de su navegador, pero no la copia del servidor. Para borrarla antes, escriba al correo de contacto.',
        ],
      },
      {
        titulo: 'Quién más trata los datos',
        parrafos: [
          'OpenAI genera las respuestas. Recibe el texto de la conversación, pero no su dirección IP. Según sus condiciones, no usa estos datos para entrenar sus modelos, salvo que el cliente lo autorice, y guarda registros de seguridad durante 30 días como máximo, salvo que la ley o la protección del servicio exijan más tiempo.',
          'Supabase aloja la base de datos del chat en la Unión Europea. Vercel aloja la web. Los 2 pueden registrar datos técnicos de la conexión, como la dirección IP, para prestar el servicio y protegerlo.',
          'Estas empresas pueden tratar datos fuera del Espacio Económico Europeo, por ejemplo en Estados Unidos. Sus contratos prevén para ello las cláusulas contractuales tipo de la Comisión Europea u otra garantía reconocida por la ley.',
          'La web no usa analítica, publicidad, mapas ni redes sociales. Las letras se cargan desde la propia web.',
        ],
      },
      {
        titulo: 'Sus derechos',
        parrafos: [
          'Puede pedir el acceso a sus datos, su rectificación, su supresión o su limitación, y oponerse a que se traten. Escriba a {correo}. Como el chat no pide identificarse, indique el día, la hora aproximada y alguna frase de la conversación para poder encontrarla.',
          'Si cree que sus datos no se han tratado bien, puede reclamar ante la Agencia Española de Protección de Datos (aepd.es).',
        ],
      },
    ],
  },
  cookies: {
    descripcion: 'Esta web no usa cookies. Qué guarda en su navegador, para qué y cómo borrarlo.',
    entradilla: 'Esta web no usa cookies, ni propias ni de terceros. Solo guarda 2 datos técnicos en su navegador.',
    apartados: [
      {
        titulo: 'La conversación con Caliu',
        parrafos: [
          'Si escribe a Caliu, la conversación se guarda en el almacenamiento local de su navegador con el nombre «caliu-conversacion». Así puede cambiar de página sin perderla. Si no usa el chat, no se guarda.',
          'Se queda ahí hasta que pulse «Empezar de nuevo» en el chat o borre los datos de la web en su navegador.',
        ],
      },
      {
        titulo: 'La posición en la página',
        parrafos: [
          'Al pasar de una página a otra, la web anota por dónde iba leyendo, para dejarle en el mismo punto si vuelve atrás. El nombre empieza por «astro:scroll-positions» y se borra al cerrar la pestaña.',
        ],
      },
      {
        titulo: 'Por qué no hay aviso de cookies',
        parrafos: [
          'Estos 2 datos son necesarios para que funcione lo que usted usa y no sirven para seguirle. La ley no exige pedir permiso para ellos, pero sí explicarlos, como se hace aquí.',
        ],
      },
      {
        titulo: 'Cómo borrarlos',
        parrafos: [
          'Abra los ajustes de su navegador, busque los datos de los sitios web y borre los de esta web. La copia de la conversación que guarda el servidor se explica en la página de [privacidad](/privacidad/).',
        ],
      },
    ],
  },
}

const ca: TextosLegales = {
  actualizado: 'Última actualització: desembre de 2026.',
  notaFormulario: 'Aquest web és una demostració: aquest formulari no envia ni desa cap dada.',
  avisoLegal: {
    descripcion: "Can Olvenda és un restaurant fictici. Qui hi ha darrere d'aquest web i quins continguts són inventats.",
    entradilla: 'Can Olvenda no existeix. Aquest web és una demostració de disseny i desenvolupament web.',
    apartados: [
      {
        titulo: "Qui hi ha darrere d'aquest web",
        parrafos: [
          "Can Olvenda és un restaurant fictici, creat per a un projecte de portfolio. No hi ha cap restaurant ni empresa al darrere, i per això no hi veurà un NIF ni dades d'un registre mercantil.",
          'La persona responsable del projecte consta a la pàgina de [privacitat](/ca/privacitat/).',
        ],
      },
      {
        titulo: 'Reserves i consultes',
        parrafos: [
          "Les reserves i les consultes són simulades. Encara que vegi una confirmació, ningú no l'espera a cap taula i ningú no rebrà el seu missatge. Tampoc no es cobra res.",
          "L'adreça, el telèfon i els correus de Can Olvenda són inventats. No els faci servir per posar-s'hi en contacte.",
        ],
      },
      {
        titulo: 'Continguts',
        parrafos: [
          "La història de la casa, l'equip, les opinions, els plats, els vins i els preus són inventats. Qualsevol semblança amb persones o negocis reals és casual. El barri, l'estació de Sarrià i les línies de tren se citen només per situar la història.",
          "Les fotos s'han fet amb intel·ligència artificial. No mostren persones, plats ni llocs reals.",
        ],
      },
      {
        titulo: 'Al·lèrgens',
        parrafos: [
          'Els al·lèrgens de la carta corresponen a plats que no existeixen. No els faci servir per decidir què pot menjar en un altre lloc.',
        ],
      },
      {
        titulo: "Caliu, l'assistent de xat",
        parrafos: [
          "Caliu no és una persona: les seves respostes les escriu un programa d'intel·ligència artificial i poden tenir errors. No les prengui com a consell mèdic ni com a informació sobre un restaurant real.",
          "Què passa amb els missatges que li escriu s'explica a la pàgina de [privacitat](/ca/privacitat/).",
        ],
      },
    ],
  },
  privacidad: {
    descripcion: 'Quines dades tracta aquest web de demostració: els formularis no envien res; el xat Caliu sí que desa els missatges.',
    entradilla: "Els formularis no envien res. El xat Caliu sí que desa el que vostè escriu. Aquí s'explica com.",
    apartados: [
      {
        titulo: 'Qui respon de les seves dades',
        parrafos: [
          'Responsable: {responsable}. Correu de contacte: {correo}.',
          'Can Olvenda és un restaurant fictici. Qui respon de les dades és la persona que ha creat aquest web.',
        ],
      },
      {
        titulo: 'Formularis de reserva i de consulta',
        parrafos: [
          "Funcionen només al seu navegador. El que hi escriu no s'envia a cap servidor ni es desa en cap base de dades.",
        ],
      },
      {
        titulo: 'Què desa el xat Caliu',
        parrafos: [
          "Quan envia un missatge a Caliu es desen el text dels seus missatges, les respostes, l'idioma de la pàgina i la data. Si al xat demana una taula, el nom, el dia, l'hora i els comensals queden escrits a la conversa, encara que no es faci cap reserva.",
          "També es desa un codi calculat a partir de la seva adreça IP. Serveix per comptar quants missatges arriben des d'una mateixa connexió. L'adreça IP no es desa en aquesta base de dades.",
          "Fer servir el xat és voluntari i pot veure la resta del web sense ell. No hi escrigui dades de salut, com ara una al·lèrgia, ni dades d'altres persones.",
        ],
      },
      {
        titulo: 'Per a què i amb quina base legal',
        parrafos: [
          "Els missatges es fan servir per respondre-li i seguir el fil de la conversa. El codi de la IP es fa servir per evitar abusos i limitar la despesa del servei. No es fan servir per a publicitat ni per crear perfils, i no es prenen decisions automàtiques que l'afectin.",
          "La base legal és l'interès legítim (article 6.1.f del Reglament General de Protecció de Dades) d'atendre qui decideix escriure al xat i de protegir el servei. S'hi pot oposar en qualsevol moment.",
        ],
      },
      {
        titulo: 'Quant de temps es desen',
        parrafos: [
          "Les converses i el codi de la IP s'esborren sols al cap de 30 dies de començar la conversa. El botó «Començar de nou» esborra la conversa del seu navegador, però no la còpia del servidor. Per esborrar-la abans, escrigui al correu de contacte.",
        ],
      },
      {
        titulo: 'Qui més tracta les dades',
        parrafos: [
          'OpenAI genera les respostes. Rep el text de la conversa, però no la seva adreça IP. Segons les seves condicions, no fa servir aquestes dades per entrenar els seus models, tret que el client ho autoritzi, i desa registres de seguretat durant 30 dies com a màxim, tret que la llei o la protecció del servei exigeixin més temps.',
          "Supabase allotja la base de dades del xat a la Unió Europea. Vercel allotja el web. Tots 2 poden registrar dades tècniques de la connexió, com ara l'adreça IP, per prestar el servei i protegir-lo.",
          "Aquestes empreses poden tractar dades fora de l'Espai Econòmic Europeu, per exemple als Estats Units. Els seus contractes hi preveuen les clàusules contractuals tipus de la Comissió Europea o una altra garantia reconeguda per la llei.",
          'El web no fa servir analítica, publicitat, mapes ni xarxes socials. Les lletres es carreguen des del mateix web.',
        ],
      },
      {
        titulo: 'Els seus drets',
        parrafos: [
          "Pot demanar l'accés a les seves dades, la rectificació, la supressió o la limitació, i oposar-se que es tractin. Escrigui a {correo}. Com que el xat no demana identificar-se, indiqui el dia, l'hora aproximada i alguna frase de la conversa per poder-la trobar.",
          "Si creu que les seves dades no s'han tractat bé, pot reclamar davant l'Agència Espanyola de Protecció de Dades (aepd.es).",
        ],
      },
    ],
  },
  cookies: {
    descripcion: 'Aquest web no fa servir galetes. Què desa al seu navegador, per a què i com esborrar-ho.',
    entradilla: 'Aquest web no fa servir galetes, ni pròpies ni de tercers. Només desa 2 dades tècniques al seu navegador.',
    apartados: [
      {
        titulo: 'La conversa amb Caliu',
        parrafos: [
          "Si escriu a Caliu, la conversa es desa a l'emmagatzematge local del seu navegador amb el nom «caliu-conversacion». Així pot canviar de pàgina sense perdre-la. Si no fa servir el xat, no es desa.",
          "S'hi queda fins que premi «Començar de nou» al xat o esborri les dades del web al seu navegador.",
        ],
      },
      {
        titulo: 'La posició a la pàgina',
        parrafos: [
          "En passar d'una pàgina a una altra, el web anota per on anava llegint, per deixar-lo al mateix punt si torna enrere. El nom comença per «astro:scroll-positions» i s'esborra en tancar la pestanya.",
        ],
      },
      {
        titulo: 'Per què no hi ha avís de galetes',
        parrafos: [
          'Aquestes 2 dades són necessàries perquè funcioni el que vostè fa servir i no serveixen per seguir-lo. La llei no exigeix demanar permís per a elles, però sí explicar-les, com es fa aquí.',
        ],
      },
      {
        titulo: 'Com esborrar-les',
        parrafos: [
          "Obri la configuració del seu navegador, busqui les dades dels llocs web i esborri les d'aquest web. La còpia de la conversa que desa el servidor s'explica a la pàgina de [privacitat](/ca/privacitat/).",
        ],
      },
    ],
  },
}

const en: TextosLegales = {
  actualizado: 'Last updated: December 2026.',
  notaFormulario: 'This website is a demo: this form does not send or store any data.',
  avisoLegal: {
    descripcion: 'Can Olvenda is a fictional restaurant. Who is behind this website and which contents are invented.',
    entradilla: 'Can Olvenda does not exist. This website is a web design and development demo.',
    apartados: [
      {
        titulo: 'Who is behind this website',
        parrafos: [
          'Can Olvenda is a fictional restaurant, created for a portfolio project. There is no restaurant or company behind it, which is why you will not find a tax number or company registration details here.',
          'The person responsible for the project is named on the [privacy](/en/privacy/) page.',
        ],
      },
      {
        titulo: 'Bookings and enquiries',
        parrafos: [
          'Bookings and enquiries are simulated. Even if you see a confirmation, no table is being held for you and nobody will receive your message. Nothing is charged either.',
          "Can Olvenda's address, phone number and email addresses are invented. Please do not use them to get in touch.",
        ],
      },
      {
        titulo: 'Content',
        parrafos: [
          'The history of the house, the team, the reviews, the dishes, the wines and the prices are invented. Any resemblance to real people or businesses is coincidental. The neighbourhood, Sarrià station and the train lines are mentioned only to give the story a setting.',
          'The photos were made with artificial intelligence. They do not show real people, dishes or places.',
        ],
      },
      {
        titulo: 'Allergens',
        parrafos: [
          'The allergens on the menu belong to dishes that do not exist. Please do not use them to decide what you can eat elsewhere.',
        ],
      },
      {
        titulo: 'Caliu, the chat assistant',
        parrafos: [
          'Caliu is not a person: its replies are written by an artificial intelligence program and may contain mistakes. Please do not treat them as medical advice or as information about a real restaurant.',
          'What happens to the messages you write is explained on the [privacy](/en/privacy/) page.',
        ],
      },
    ],
  },
  privacidad: {
    descripcion: 'What data this demo website handles: the forms send nothing; the Caliu chat does store your messages.',
    entradilla: 'The forms send nothing. The Caliu chat does store what you write. This page explains how.',
    apartados: [
      {
        titulo: 'Who is responsible for your data',
        parrafos: [
          'Data controller: {responsable}. Contact email: {correo}.',
          'Can Olvenda is a fictional restaurant. The person responsible for the data is the one who created this website.',
        ],
      },
      {
        titulo: 'Booking and enquiry forms',
        parrafos: [
          'They work only in your browser. What you type in them is not sent to any server or stored in any database.',
        ],
      },
      {
        titulo: 'What the Caliu chat stores',
        parrafos: [
          'When you send Caliu a message, the text of your messages, the replies, the language of the page and the date are stored. If you ask for a table in the chat, the name, day, time and number of guests remain written in the conversation, even though no booking is made.',
          'A code calculated from your IP address is also stored. It is used to count how many messages come from the same connection. The IP address itself is not stored in that database.',
          "Using the chat is optional and you can see the rest of the website without it. Please do not write health details, such as an allergy, or other people's details.",
        ],
      },
      {
        titulo: 'Why, and on what legal basis',
        parrafos: [
          'Messages are used to reply to you and follow the conversation. The IP code is used to prevent abuse and limit the cost of the service. They are not used for advertising or profiling, and no automated decisions that affect you are made.',
          'The legal basis is the legitimate interest (Article 6(1)(f) of the General Data Protection Regulation) in answering those who choose to write to the chat and in protecting the service. You can object at any time.',
        ],
      },
      {
        titulo: 'How long it is kept',
        parrafos: [
          'Conversations and the IP code are deleted automatically 30 days after the conversation begins. The “Start again” button deletes the conversation from your browser, but not the copy on the server. To have it deleted sooner, write to the contact email.',
        ],
      },
      {
        titulo: 'Who else handles the data',
        parrafos: [
          'OpenAI generates the replies. It receives the text of the conversation, but not your IP address. Under its terms, it does not use this data to train its models unless the customer allows it, and it keeps security logs for 30 days at most, unless the law or the protection of the service requires longer.',
          'Supabase hosts the chat database in the European Union. Vercel hosts the website. These 2 companies may log technical connection data, such as the IP address, to provide and protect the service.',
          "These companies may process data outside the European Economic Area, for example in the United States. Their contracts provide for the European Commission's standard contractual clauses or another safeguard recognised by law.",
          'The website uses no analytics, advertising, maps or social networks. Fonts are loaded from the website itself.',
        ],
      },
      {
        titulo: 'Your rights',
        parrafos: [
          'You can ask for access to your data, or for it to be corrected, deleted or restricted, and you can object to its use. Write to {correo}. As the chat does not ask you to identify yourself, please give the day, the approximate time and a phrase from the conversation so that it can be found.',
          'If you believe your data has not been handled properly, you can complain to the Spanish Data Protection Agency (aepd.es).',
        ],
      },
    ],
  },
  cookies: {
    descripcion: 'This website does not use cookies. What it stores in your browser, why, and how to delete it.',
    entradilla:
      'This website does not use cookies, either its own or third-party. It only stores 2 pieces of technical data in your browser.',
    apartados: [
      {
        titulo: 'Your conversation with Caliu',
        parrafos: [
          "If you write to Caliu, the conversation is stored in your browser's local storage under the name “caliu-conversacion”. This lets you change page without losing it. If you do not use the chat, it is not stored.",
          "It stays there until you press “Start again” in the chat or clear this website's data in your browser.",
        ],
      },
      {
        titulo: 'Your position on the page',
        parrafos: [
          'When you move from one page to another, the website notes how far you had read, so that it can return you to the same point if you go back. The name begins with “astro:scroll-positions” and it is deleted when you close the tab.',
        ],
      },
      {
        titulo: 'Why there is no cookie notice',
        parrafos: [
          'These 2 pieces of data are needed for the features you use and are not used to track you. The law does not require permission for them, but it does require them to be explained, as they are here.',
        ],
      },
      {
        titulo: 'How to delete them',
        parrafos: [
          "Open your browser's settings, find the site data section and delete the data for this website. The copy of the conversation kept on the server is explained on the [privacy](/en/privacy/) page.",
        ],
      },
    ],
  },
}

export const textosLegales: Record<Idioma, TextosLegales> = { es, ca, en }
