import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export interface Cliente {
  id: string
  nombre: string
  apellidos: string
  email: string
  telefono: string | null
  calle: string | null
  codigo_postal: string | null
  ciudad: string | null
  provincia: string | null
  acepta_newsletter: boolean
}

interface Auth {
  cargando: boolean
  session: Session | null
  cliente: Cliente | null
  recargarCliente: () => Promise<void>
  cerrarSesion: () => Promise<void>
}

const Contexto = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [cliente, setCliente] = useState<Cliente | null>(null)
  const [cargando, setCargando] = useState(Boolean(supabase))

  const cargarCliente = useCallback(async (s: Session | null) => {
    if (!supabase || !s) { setCliente(null); return }
    const { data } = await supabase.from('clientes').select('*').eq('id', s.user.id).maybeSingle()
    setCliente((data as Cliente | null) ?? null)
  }, [])

  useEffect(() => {
    if (!supabase) return
    let vivo = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!vivo) return
      setSession(data.session)
      await cargarCliente(data.session)
      if (vivo) setCargando(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, s) => {
      setSession(s)
      // Se difiere para no bloquear el callback de Auth con otra llamada.
      window.setTimeout(() => { void cargarCliente(s) }, 0)
    })
    return () => { vivo = false; sub.subscription.unsubscribe() }
  }, [cargarCliente])

  const valor = useMemo<Auth>(() => ({
    cargando, session, cliente,
    recargarCliente: () => cargarCliente(session),
    cerrarSesion: async () => { await supabase?.auth.signOut() },
  }), [cargando, session, cliente, cargarCliente])

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useAuth() {
  const c = useContext(Contexto)
  if (!c) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return c
}
