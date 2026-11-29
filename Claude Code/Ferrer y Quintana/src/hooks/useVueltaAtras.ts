import { useLocation, useNavigationType } from 'react-router-dom'

// La primera entrada del historial (la de la carga de la página) tiene la clave 'default'. Mientras
// no se haya navegado dentro de la web, un POP con esa clave es la carga inicial, no un "atrás".
let yaNavego = false

/** Lo llama el Layout cuando cambia la ubicación después de la carga inicial. */
export function marcarNavegacion() {
  yaNavego = true
}

/**
 * True cuando la página se muestra porque el usuario ha vuelto atrás o adelante en el historial
 * (flecha del navegador). En ese caso debe aparecer tal como estaba, sin animaciones de entrada.
 */
export function useVueltaAtras(): boolean {
  const tipo = useNavigationType()
  const { key } = useLocation()
  return tipo === 'POP' && (key !== 'default' || yaNavego)
}
