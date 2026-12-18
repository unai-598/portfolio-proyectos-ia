// Validación común de los formularios simulados (Reservas y Contacto). PRD 5 «Formulario»:
// se valida al enviar y al salir de cada campo; el error va junto al campo, enlazado con aria-describedby,
// y el campo se marca con aria-invalid. Nunca se envía nada: el envío lo decide quien llama.

/** Correo con forma nombre@dominio.ext («laura@ejemplo» no vale). */
export const correoValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

/** Teléfono de 9 cifras o con prefijo internacional (+34… o 0034…). Se ignoran espacios, guiones, puntos y paréntesis. */
export function telefonoValido(v: string): boolean {
  const limpio = v.replace(/[\s.\-()]/g, '')
  return /^\d{9}$/.test(limpio) || /^(\+|00)\d{8,15}$/.test(limpio)
}

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export interface Regla {
  control: Control
  /** Devuelve el mensaje de error o null si está bien. */
  validar: () => string | null
}

/** Pinta (o quita) el error de un campo. El párrafo de error tiene id `${control.id}-error`. */
export function marcarError(control: Control, mensaje: string | null) {
  const error = document.getElementById(`${control.id}-error`)
  if (error) {
    error.textContent = mensaje ?? ''
    error.hidden = !mensaje
  }
  if (mensaje) control.setAttribute('aria-invalid', 'true')
  else control.removeAttribute('aria-invalid')
}

/**
 * Prepara la validación al salir de cada campo y devuelve `validarTodo()`, que valida todos,
 * lleva el foco al primero con error y devuelve cuántos errores hay.
 */
export function prepararValidacion(reglas: Regla[], signal: AbortSignal) {
  for (const r of reglas) {
    let tocado = false
    const evento = r.control instanceof HTMLInputElement && r.control.type === 'checkbox' ? 'change' : 'input'
    r.control.addEventListener(
      evento,
      () => {
        tocado = true
        // Si ya tenía error, se corrige en cuanto el dato es válido.
        if (r.control.getAttribute('aria-invalid') === 'true') marcarError(r.control, r.validar())
      },
      { signal },
    )
    r.control.addEventListener(
      'blur',
      () => {
        if (tocado || r.control.getAttribute('aria-invalid') === 'true') marcarError(r.control, r.validar())
      },
      { signal },
    )
  }

  return function validarTodo(): number {
    let primero: Control | null = null
    let errores = 0
    for (const r of reglas) {
      const mensaje = r.validar()
      marcarError(r.control, mensaje)
      if (mensaje) {
        errores++
        primero ??= r.control
      }
    }
    primero?.focus()
    return errores
  }
}

/** Quita todos los errores y vacía el formulario. */
export function reiniciar(form: HTMLFormElement, reglas: Regla[]) {
  form.reset()
  reglas.forEach((r) => marcarError(r.control, null))
}
