// Fundido entre páginas (PRD, «Movimiento» 1): 280 ms con la curva común de la web.
// Se aplica en <html> desde el Layout; Astro lo desactiva solo con prefers-reduced-motion.
import type { TransitionDirectionalAnimations } from 'astro'

const CURVA = 'cubic-bezier(0.2, 0.7, 0.2, 1)'
const DURACION = '280ms'

const par = {
  old: { name: 'astroFadeOut', duration: DURACION, easing: CURVA, fillMode: 'both' },
  new: { name: 'astroFadeIn', duration: DURACION, easing: CURVA, fillMode: 'both' },
}

export const fundido: TransitionDirectionalAnimations = { forwards: par, backwards: par }
