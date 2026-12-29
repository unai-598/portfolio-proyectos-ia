// Pasa a la demo las lecturas de E1 a E9 que guardó la prueba con un modelo. No llama a la IA ni gasta.
//   npm run guardar-ejemplos -- gpt-5.4
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { validarRespuestaIA } from '../src/lib/reglas/index.ts'

const raiz = join(import.meta.dirname, '..')
const modelo = process.argv[2]
if (!modelo) throw new Error('Falta el modelo: npm run guardar-ejemplos -- gpt-5.4')
const prueba = JSON.parse(readFileSync(join(raiz, 'evaluacion', 'respuestas', `${modelo}.json`), 'utf8'))
const pedidos = Object.fromEntries(
  Array.from({ length: 9 }, (_, i) => `E${i + 1}`).map((id) => {
    const v = validarRespuestaIA(prueba.pedidos[id]?.respuesta)
    if (!v.ok) throw new Error(`${id} no tiene una lectura válida: ${v.errores.join('; ')}`)
    return [id, v.valor]
  }),
)
const datos = { origen: 'prueba', fecha: prueba.fecha, modelo: prueba.modelo, pedidos }
writeFileSync(join(raiz, 'datos', 'lecturas-ejemplo.json'), `${JSON.stringify(datos, null, 2)}\n`)
console.log(`Guardadas E1 a E9 de ${modelo} (${prueba.fecha}) en datos/lecturas-ejemplo.json.`)
