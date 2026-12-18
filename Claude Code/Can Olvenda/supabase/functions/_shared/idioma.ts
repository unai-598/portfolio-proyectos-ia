// Idioma en que escribe el visitante, por palabras propias de cada lengua. Lo decide el servidor porque
// el modelo, en mensajes cortos, seguía a veces en el idioma anterior o en el de las instrucciones.
export type Idioma = 'es' | 'ca' | 'en'
/** Los de la web y los de visitantes frecuentes, para contestarles también en su lengua. */
export type IdiomaChat = Idioma | 'fr' | 'it' | 'de' | 'pt'

// Palabras propias de cada idioma, evitando en lo posible las que comparten varios.
const PALABRAS: Record<IdiomaChat, string> = {
  es: 'el los las del y qué cuál cuáles quién quiero quería quisiera querría tienen tienes hay para con sin mañana sábado domingo miércoles jueves viernes gracias buenos buenas días tardes noche noches dónde cuándo cómo cuánto mesa seremos somos llevan lleva abren cierran puedo platos hoy nombre pues sí',
  ca: 'els amb sense què quin quina quins quines vull voldria teniu té hi ha per demà dissabte diumenge dimecres dijous divendres gràcies bon bona dia tarda vespre nit quan com quant taula serem som porten porta obren tanquen puc plats avui nom doncs i',
  en: "the what which who where when how is are and do does you your have has for would like want to can could with without table book please hello hi thanks thank we my free dishes open close tomorrow saturday sunday wednesday thursday friday tonight yes there any i'd i'm what's",
  fr: "bonjour bonsoir merci avez vous une pour je voudrais réserver samedi dimanche soir est ce que quels quelles des sans avec demain le nous sommes oui où",
  it: 'buongiorno buonasera grazie vorrei prenotare un tavolo sabato domenica sera avete senza il gli che quali sono siamo domani è dove',
  de: 'guten tag abend danke ich möchte haben sie einen eine tisch für samstag sonntag ist das der die und ohne mit wir sind morgen welche wo',
  pt: 'olá obrigado obrigada gostaria uma noite vocês têm sem não quais são somos amanhã onde você o os',
}
const LISTAS = (Object.keys(PALABRAS) as IdiomaChat[]).map((id) => [id, new Set(PALABRAS[id].split(' '))] as const)

const palabras = (texto: string) => texto.toLowerCase().replace(/’/g, "'").match(/[\p{L}']+/gu) ?? []

/** Idioma claro de un texto, o null si no se puede saber («ok», un número, un nombre, otra lengua). */
export function detectarIdioma(texto: string): IdiomaChat | null {
  const lista = palabras(texto)
  const puntos = LISTAS.map(([id, set]) => [id, lista.filter((p) => set.has(p)).length] as const).sort((a, b) => b[1] - a[1])
  const [mejor, segundo] = puntos
  const minimo = lista.length <= 5 && segundo[1] === 0 ? 1 : 2
  return mejor[1] >= minimo && mejor[1] > segundo[1] ? mejor[0] : null
}

/**
 * Idioma de la respuesta: el del último mensaje; si es corto y no está claro, el del mensaje anterior que sí lo esté,
 * y si no hay, el de la página. Devuelve null con un texto largo en otra lengua: entonces lo decide el modelo.
 */
export function idiomaDeRespuesta(mensaje: string, anteriores: string[], pagina: Idioma): IdiomaChat | null {
  const actual = detectarIdioma(mensaje)
  if (actual) return actual
  if (palabras(mensaje).length > 3) return null
  for (const m of [...anteriores].reverse()) {
    const previo = detectarIdioma(m)
    if (previo) return previo
    if (palabras(m).length > 3) return null
  }
  return pagina
}
