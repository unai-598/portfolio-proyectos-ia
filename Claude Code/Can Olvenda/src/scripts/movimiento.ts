// Aparición al bajar (PRD, «Movimiento» 2): cada elemento con `data-aparecer` (o los hijos de
// `data-aparecer-grupo`) aparece y sube unos 14 px la primera vez que entra en pantalla.
// Se reinicia en cada cambio de página (View Transitions). Con «reducir movimiento» no hace nada:
// el CSS ya muestra todo.

let observador: IntersectionObserver | undefined

function iniciar() {
  observador?.disconnect()
  const elementos = document.querySelectorAll<HTMLElement>('[data-aparecer]:not(.ha-aparecido), [data-aparecer-grupo]:not(.ha-aparecido)')
  if (!elementos.length) return

  // Escalonado automático de los hijos de un grupo.
  document.querySelectorAll<HTMLElement>('[data-aparecer-grupo]').forEach((grupo) => {
    Array.from(grupo.children).forEach((hijo, i) => {
      if (hijo instanceof HTMLElement && !hijo.style.getPropertyValue('--orden')) hijo.style.setProperty('--orden', String(i))
    })
  })

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elementos.forEach((el) => el.classList.add('ha-aparecido'))
    return
  }

  observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue
        entrada.target.classList.add('ha-aparecido')
        observador?.unobserve(entrada.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  )
  elementos.forEach((el) => observador!.observe(el))
}

document.addEventListener('astro:after-swap', () => document.documentElement.classList.add('js'))
document.addEventListener('astro:page-load', iniciar)
