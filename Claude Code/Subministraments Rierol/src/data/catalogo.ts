// Catálogo (unos 300 productos) y los 40 clientes, listos para la web (páginas y scripts del navegador).
// Fuente: datos/catalogo.json y datos/clientes.json. Todo inventado.
//
// Uso:
//   import { CATALOGO, CLIENTES } from '@/data/catalogo'
//   import { buscarEnCatalogo } from '@/lib/reglas/index.ts'
//   buscarEnCatalogo(CATALOGO, 'codo de cobre del 22')
import productos from '../../datos/catalogo.json'
import clientes from '../../datos/clientes.json'
import { crearCatalogo, type Cliente, type Producto } from '../lib/reglas/index.ts'

export const CATALOGO = crearCatalogo(productos as Producto[])
export const CLIENTES: readonly Cliente[] = clientes as Cliente[]
