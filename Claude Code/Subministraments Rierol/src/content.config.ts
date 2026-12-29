// Colecciones con esquema. Validan al preparar la web (build) que los datos compartidos están completos.
// Para usarlos en páginas y en scripts del navegador, importar los módulos tipados de src/data/
// (p. ej. `PEDIDOS_EJEMPLO` de src/data/pedidos-ejemplo.ts), que leen los mismos JSON.
import { defineCollection } from 'astro:content'
import { file } from 'astro/loaders'
import { z } from 'astro/zod'

const canal = z.enum(['correo', 'whatsapp', 'pdf', 'foto'])

const cliente = z.object({
  codigo: z.string().regex(/^C\d{3}$/),
  tienda: z.string().min(1),
  contacto: z.string().min(1),
  poblacion: z.string().min(1),
})

const pedidosEjemplo = defineCollection({
  loader: file('datos/pedidos-ejemplo.json'),
  schema: z
    .object({
      id: z.enum(['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9']),
      orden: z.number().int().min(1).max(9),
      canal,
      tarjeta: z.object({ cliente: z.string().min(1), especial: z.string().min(1) }),
      cliente: cliente.nullable(),
      remitente: z.object({
        nombre: z.string().min(1),
        correo: z.email().optional(),
        telefono: z.string().regex(/^\+34 \d{3} \d{3} \d{3}$/).optional(),
      }),
      asunto: z.string().min(1).optional(),
      texto: z.string().min(1).optional(),
      pdf: z
        .object({
          cabecera: z.string().min(1),
          columnas: z.tuple([z.string(), z.string()]),
          filas: z.array(z.object({ descripcion: z.string().min(1), cantidad: z.number().int() })).min(1),
          pie: z.string().min(1),
          alt: z.string().min(1),
        })
        .optional(),
      foto: z.object({ src: z.string().regex(/^[\w/.-]+\.webp$/), alt: z.string().min(1) }).optional(),
      transcripcion: z.string().min(1).optional(),
    })
    .refine((p) => p.texto || p.pdf || p.foto, { message: 'Cada pedido necesita texto, pdf o foto' })
    .refine((p) => (p.canal === 'pdf') === Boolean(p.pdf), { message: 'Solo el canal pdf lleva hoja PDF' })
    .refine((p) => (p.canal === 'foto') === Boolean(p.foto), { message: 'Solo el canal foto lleva foto' }),
})

export const collections = { pedidosEjemplo }
