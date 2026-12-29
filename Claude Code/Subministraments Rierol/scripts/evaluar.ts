// La prueba de los 100 pedidos. Pasa cada pedido por la IA con la misma lectura y las mismas reglas que la demo,
// lo compara con evaluacion/soluciones.json y guarda evaluacion/resultados.json, que es lo que lee la web.
//
//   npm run evaluar                                        prueba entera, 2 modelos (gasta dinero de OpenAI)
//   npm run evaluar -- --modelo gpt-5.4-mini --pedidos 5   versión corta
//   npm run evaluar -- --continuar                         sigue una prueba que se paró, sin repetir lo ya leído
//   npm run evaluar -- --comparar                          vuelve a corregir lo ya leído, sin llamar a la IA ni gastar
//
// La clave se lee de OPENAI_API_KEY en el .env de la carpeta principal. Nunca se escribe ni se enseña.
// Las lecturas de la prueba entera se guardan en evaluacion/respuestas/{modelo}.json, junto con las de E1 a E9
// (los ejemplos de la demo), que no cuentan en los resultados.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { medidasModelo, validarResultados, validarTarifas, type ResultadoPedido, type Resultados } from '../src/lib/evaluacion.ts'
import { costeUsd, leerPedidoConIA, type EntradaPedido, type Tokens } from '../src/lib/ia/leer.ts'
import { compararPedido, elegirRepartidos, type Solucion } from '../src/lib/prueba/comparar.ts'
import { cargarCatalogo, cargarClientes } from '../src/lib/reglas/cargar-node.ts'
import { crearRevision, evaluarRevision, type RespuestaIA } from '../src/lib/reglas/index.ts'

const RAIZ = join(import.meta.dirname, '..')
const EVALUACION = join(RAIZ, 'evaluacion')
const RESULTADOS = join(EVALUACION, 'resultados.json')
const A_LA_VEZ = 4
const INTENTOS = 3

interface Guardada {
  /** null si la IA no contestó bien en ningún intento. */
  respuesta: RespuestaIA | null
  motivo?: string
  tokens: Tokens
}
interface Respuestas {
  fecha: string
  modelo: string
  pedidos: Record<string, Guardada>
}

const salir = (mensaje: string): never => {
  console.error(mensaje)
  process.exit(1)
}
const leerJson = (ruta: string) => JSON.parse(readFileSync(ruta, 'utf8'))
const guardar = (ruta: string, datos: unknown) => writeFileSync(ruta, `${JSON.stringify(datos, null, 2)}\n`)
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))
const hoy = () => new Date().toLocaleDateString('sv-SE') // aaaa-mm-dd

const { values: op } = parseArgs({
  options: {
    modelo: { type: 'string' },
    pedidos: { type: 'string' },
    continuar: { type: 'boolean', default: false },
    comparar: { type: 'boolean', default: false },
  },
})

const tarifas = validarTarifas(leerJson(join(EVALUACION, 'tarifas.json')))
const catalogo = cargarCatalogo()
const clientes = cargarClientes()
const todas = leerJson(join(EVALUACION, 'soluciones.json')) as Solucion[]

if (op.modelo && !tarifas.modelos[op.modelo])
  salir(`No conozco el modelo «${op.modelo}». Los que tienen precio en evaluacion/tarifas.json: ${Object.keys(tarifas.modelos).join(', ')}.`)
const modelos = op.modelo ? [op.modelo] : Object.keys(tarifas.modelos)
const cuantos = op.pedidos === undefined ? todas.length : Number(op.pedidos)
if (!Number.isInteger(cuantos) || cuantos < 1) salir('«--pedidos» tiene que ser un número entero mayor que 0.')
const corta = cuantos < todas.length
if (corta && (op.continuar || op.comparar)) salir('«--continuar» y «--comparar» son para la prueba entera: no van con «--pedidos».')
const soluciones = elegirRepartidos(todas, cuantos)

// ------------------------------------------------------------------ Qué se envía a la IA
const archivo = (ruta: string, mime: string): EntradaPedido => ({
  tipo: mime === 'application/pdf' ? 'pdf' : 'foto',
  archivo: { nombre: 'pedido', mime, base64: readFileSync(ruta).toString('base64') },
})

function rutaPedido(s: Solucion): string {
  const extension = s.canal === 'pdf' ? 'pdf' : s.canal === 'foto' ? 'webp' : 'txt'
  return join(EVALUACION, 'pedidos', `${s.id}.${extension}`)
}

function entradaPrueba(s: Solucion): EntradaPedido {
  const ruta = rutaPedido(s)
  if (s.canal === 'pdf') return archivo(ruta, 'application/pdf')
  if (s.canal === 'foto') return archivo(ruta, 'image/webp')
  return { tipo: 'texto', texto: readFileSync(ruta, 'utf8').trim() }
}

/** E1 a E9, igual que los envía el botón «Pasarlo ahora por la IA» (herramienta.ts, peticionDeEjemplo). */
function entradasEjemplo(): { id: string; entrada: EntradaPedido }[] {
  const media = join(RAIZ, 'public', 'media')
  return leerJson(join(RAIZ, 'datos', 'pedidos-ejemplo.json')).map((p: any) => {
    if (p.canal === 'pdf') return { id: p.id, entrada: archivo(join(media, 'demo', 'e3-hoja-malagrida.pdf'), 'application/pdf') }
    if (p.canal === 'foto') return { id: p.id, entrada: archivo(join(media, p.foto.src), 'image/webp') }
    const r = p.remitente
    const de = p.canal === 'correo' ? `${r.nombre} <${r.correo}>` : p.cliente ? `${r.nombre} · ${r.telefono}` : r.telefono
    const cabecera = [`De: ${de}`, p.asunto ? `Asunto: ${p.asunto}` : null].filter(Boolean).join('\n')
    return { id: p.id, entrada: { tipo: 'texto', texto: `${cabecera}\n\n${p.texto ?? ''}` } }
  })
}

// ------------------------------------------------------------------ Llamadas a la IA
function leerClave(): string {
  const ruta = join(RAIZ, '.env')
  const env = existsSync(ruta) ? readFileSync(ruta, 'utf8') : ''
  const clave = env.match(/^\s*OPENAI_API_KEY=(.*)$/m)?.[1]?.trim().replace(/^["']|["']$/g, '')
  return clave || salir('Falta la clave: escribe OPENAI_API_KEY=… en el archivo .env de la carpeta principal.')
}

/** Fallos que no se arreglan repitiendo (clave, permisos, modelo o saldo): se para la prueba para no gastar. */
const sinArreglo = (motivo: string) => /^OpenAI (400|401|403|404)|insufficient_quota/.test(motivo)

async function leer(entrada: EntradaPedido, modelo: string, apiKey: string): Promise<Guardada> {
  const tokens: Tokens = { entrada: 0, entradaCache: 0, salida: 0 }
  let motivo = ''
  for (let intento = 1; intento <= INTENTOS; intento++) {
    const r = await leerPedidoConIA(entrada, { apiKey, modelo, catalogo })
    // Los intentos fallidos también se pagan: se suman todos.
    tokens.entrada += r.tokens.entrada
    tokens.entradaCache += r.tokens.entradaCache
    tokens.salida += r.tokens.salida
    if (r.ok) return { respuesta: r.respuesta, tokens }
    motivo = r.motivo
    if (sinArreglo(motivo)) throw new Error(motivo)
    if (intento < INTENTOS) await esperar(motivo.startsWith('OpenAI 429') ? 20_000 * intento : 2_000)
  }
  return { respuesta: null, motivo, tokens }
}

async function pasarPedidos(
  lista: { id: string; entrada: EntradaPedido }[],
  guardadas: Respuestas,
  apiKey: string,
  alGuardar: () => void,
) {
  const pendientes = lista.filter((p) => !guardadas.pedidos[p.id]?.respuesta)
  let siguiente = 0
  let hechos = 0
  let error: Error | null = null
  await Promise.all(
    Array.from({ length: A_LA_VEZ }, async () => {
      while (!error && siguiente < pendientes.length) {
        const p = pendientes[siguiente++]!
        try {
          const g = await leer(p.entrada, guardadas.modelo, apiKey)
          guardadas.pedidos[p.id] = g
          alGuardar()
          console.log(`  ${++hechos}/${pendientes.length} ${p.id}${g.respuesta ? '' : ` · la IA no ha contestado bien (${g.motivo})`}`)
        } catch (e) {
          error = e as Error
        }
      }
    }),
  )
  if (error) {
    const seguir = corta ? '' : ' Lo leído hasta ahora está guardado: cuando lo arregles, sigue con «npm run evaluar -- --continuar».'
    salir(`\nPrueba parada: ${(error as Error).message}.${seguir}`)
  }
}

/** Cambio oficial del Banco Central Europeo: euros por 1 $. */
async function cambioBCE(): Promise<Resultados['cambio']> {
  const r = await fetch('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml')
  const xml = await r.text()
  const fecha = xml.match(/time=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1]
  const dolares = Number(xml.match(/currency=['"]USD['"]\s+rate=['"]([\d.]+)['"]/)?.[1])
  if (!r.ok || !fecha || !(dolares > 0)) throw new Error('el Banco Central Europeo no ha devuelto el cambio')
  return { usdEur: Math.round((1 / dolares) * 10_000) / 10_000, fecha }
}

// ------------------------------------------------------------------ La prueba
const lista = [
  ...(op.comparar
    ? []
    : soluciones.map((s) => {
        if (!existsSync(rutaPedido(s))) salir(`Falta el pedido ${s.id} (${rutaPedido(s)}).`)
        return { id: s.id, entrada: entradaPrueba(s) }
      })),
  ...(op.comparar || corta ? [] : entradasEjemplo()),
]

const anterior = existsSync(RESULTADOS) ? validarResultados(leerJson(RESULTADOS)) : null
let cambio: Resultados['cambio']
if (op.comparar && anterior) cambio = anterior.cambio
else
  try {
    cambio = await cambioBCE() // antes de gastar: sin cambio no hay coste en euros
  } catch (e) {
    cambio = salir(`No se puede empezar: ${(e as Error).message}. Prueba más tarde.`)
  }

const apiKey = op.comparar ? '' : leerClave()
const carpeta = join(EVALUACION, 'respuestas')
const resultados: Resultados = { fecha: hoy(), cambio, modelos: [] }

for (const modelo of modelos) {
  const ruta = join(carpeta, `${modelo}.json`)
  const reutilizar = op.continuar || op.comparar
  if (op.comparar && !existsSync(ruta)) salir(`No hay lecturas guardadas de ${modelo}: haz antes la prueba.`)
  const guardadas: Respuestas =
    reutilizar && existsSync(ruta) ? leerJson(ruta) : { fecha: hoy(), modelo, pedidos: {} }

  if (!op.comparar) {
    console.log(`\n${modelo}: ${lista.length} pedidos`)
    if (!corta) mkdirSync(carpeta, { recursive: true })
    await pasarPedidos(lista, guardadas, apiKey, () => {
      if (!corta) guardar(ruta, guardadas)
    })
  }

  const pedidos = soluciones.map((s): ResultadoPedido => {
    const g = guardadas.pedidos[s.id] ?? salir(`Falta la lectura de ${s.id} con ${modelo}: usa «--continuar».`)
    const vista = g.respuesta ? evaluarRevision(crearRevision(g.respuesta, catalogo, clientes), catalogo) : null
    return compararPedido(s, vista, g.tokens)
  })
  resultados.fecha = guardadas.fecha
  resultados.modelos.push({ modelo, pedidos })

  const m = medidasModelo({ modelo, pedidos }, tarifas, cambio.usdEur)
  const gasto = Object.values(guardadas.pedidos).reduce((s, g) => s + costeUsd(g.tokens, tarifas.modelos[modelo]!), 0)
  const porcentaje = (v: number | null) => (v === null ? '—' : `${(v * 100).toFixed(1).replace('.', ',')} %`)
  console.log(`\n${modelo} · ${pedidos.length} pedidos`)
  console.log(`  Líneas correctas:         ${porcentaje(m.lineasCorrectas)}`)
  console.log(`  Pedidos perfectos:        ${porcentaje(m.pedidosPerfectos)}`)
  console.log(`  Errores colados en verde: ${m.verdesMal} de ${m.verdes}`)
  console.log(`  Coste por pedido:         ${m.costePorPedido?.toFixed(4).replace('.', ',')} €`)
  console.log(`  Gasto total:              ${gasto.toFixed(2).replace('.', ',')} $`)
  const mal = pedidos.filter((p) => !p.perfecto).map((p) => p.id)
  if (mal.length) console.log(`  Con algo que corregir:    ${mal.join(', ')}`)
}

guardar(RESULTADOS, validarResultados(resultados))
console.log('\nGuardado en evaluacion/resultados.json.')
if (corta || modelos.length < Object.keys(tarifas.modelos).length)
  console.log('OJO: es una versión corta. Antes de preparar la web, deja resultados.json como estaba (o bórralo si no existía).')
