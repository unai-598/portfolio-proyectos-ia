// Cronómetro para medir los tiempos de evaluacion/tiempos.json. Solo existe con `npm run dev`
// (http://localhost:4321/cronometro/): al preparar la web no se crea ninguna página ni entra en dist/.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { PEDIDOS_CRONOMETRO, PRACTICA } from './pedidos.mjs'

const TIPOS = { pdf: 'application/pdf', webp: 'image/webp' }

export default function cronometro() {
  return {
    name: 'cronometro',
    hooks: {
      'astro:config:setup'({ command, injectRoute }) {
        if (command === 'dev') injectRoute({ pattern: '/cronometro', entrypoint: './scripts/cronometro/pagina.astro' })
      },
      'astro:server:setup'({ server }) {
        const carpeta = join(process.cwd(), 'evaluacion')
        server.middlewares.use('/__cronometro/pedido', (req, res) => {
          const [, id, ext] = /^\/(P\d{3})\.(pdf|webp)$/.exec(req.url ?? '') ?? []
          const ruta = id ? join(carpeta, 'pedidos', `${id}.${ext}`) : ''
          if (!id || !existsSync(ruta)) return res.writeHead(404).end()
          res.writeHead(200, { 'Content-Type': TIPOS[ext] }).end(readFileSync(ruta))
        })
        server.middlewares.use('/__cronometro/guardar', (req, res) => {
          let cuerpo = ''
          req.on('data', (t) => (cuerpo += t))
          req.on('end', () => {
            try {
              // Solo desde la propia página: otra web abierta en el navegador no puede escribir aquí.
              if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') throw new Error('petición no válida')
              const t = JSON.parse(cuerpo)
              const bien = (s) => typeof s === 'number' && Number.isFinite(s) && s > 0
              const completos = PEDIDOS_CRONOMETRO.map((id) => {
                const p = t[id]
                if (id === PRACTICA || !bien(p?.aMano) || !bien(p?.revisando)) throw new Error(`faltan los tiempos de ${id}`)
                return { id, aMano: Math.round(p.aMano * 10) / 10, revisando: Math.round(p.revisando * 10) / 10 }
              })
              const ruta = join(carpeta, 'tiempos.json')
              if (existsSync(ruta)) throw new Error('ya existe evaluacion/tiempos.json; bórralo si quieres guardar otros')
              const hoy = new Date()
              const fecha = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
              writeFileSync(ruta, `${JSON.stringify({ fecha, pedidos: completos }, null, 2)}\n`)
              res.writeHead(200).end('ok')
            } catch (e) {
              res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }).end(e.message)
            }
          })
        })
      },
    },
  }
}
