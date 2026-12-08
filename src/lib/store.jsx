import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { professional as defaultProfessional } from '../data/mock.js'
import { api, getToken, setToken } from './api.js'

/*
 * Estado do app, carregado da API local (server/). O painel da profissional
 * atualiza sozinho a cada poucos segundos, então um agendamento feito no celular
 * aparece no computador quase na hora.
 */
const StoreContext = createContext(null)
// No Netlify cada chamada conta no plano: busca a cada 15 s (cliente: 45 s), pausa com a aba escondida
// e busca na hora quando a pessoa volta para a aba / desbloqueia o celular.
const POLL_MS = 15000

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false) // já sabemos se há sessão?
  const [offline, setOffline] = useState(false)
  const [site, setSite] = useState(defaultProfessional)
  const [booked, setBooked] = useState([])
  const [appointments, setAppointments] = useState([])
  const [notifications, setNotifications] = useState([])
  const [settings, setSettings] = useState(null)
  const settingsLoaded = useRef(false)

  const refreshPublic = useCallback(async () => {
    try {
      const [s, b] = await Promise.all([api('/site'), api('/booked')])
      setSite(s.profile)
      setBooked(b)
      setOffline(false)
    } catch (e) {
      if (e.status === 0) setOffline(true)
    }
  }, [])

  const refreshPrivate = useCallback(async (u = user) => {
    if (!u) { setAppointments([]); setNotifications([]); setSettings(null); return }
    try {
      const list = await api('/appointments')
      setAppointments(list)
      if (u.role === 'professional') {
        // as configurações só mudam pelo próprio painel: carrega uma vez
        const [n, st] = await Promise.all([api('/notifications'), settingsLoaded.current ? null : api('/settings')])
        setNotifications(n)
        if (st) { settingsLoaded.current = true; setSettings((cur) => cur ?? st) }
      }
    } catch (e) {
      if (e.status === 401) { setToken(null); setUser(null) }
    }
  }, [user])

  // Início: dados públicos + sessão salva
  useEffect(() => {
    refreshPublic()
    if (!getToken()) { setReady(true); return }
    api('/me').then((r) => setUser(r.user)).catch(() => setToken(null)).finally(() => setReady(true))
  }, [refreshPublic])

  // Dados da conta + atualização periódica (só com a aba visível)
  useEffect(() => {
    settingsLoaded.current = false
    refreshPrivate(user)
    if (!user) return
    const tick = () => {
      if (document.hidden) return
      refreshPrivate(user)
      api('/booked').then(setBooked).catch(() => {})
    }
    const id = setInterval(tick, user.role === 'professional' ? POLL_MS : POLL_MS * 3)
    const onVisible = () => { if (!document.hidden) tick() }
    document.addEventListener('visibilitychange', onVisible)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVisible) }
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(async (email, password) => {
    const r = await api('/auth/login', { method: 'POST', body: { email, password } })
    setToken(r.token); setSettings(null); setUser(r.user)
    return r.user
  }, [])

  const register = useCallback(async (fields) => {
    const r = await api('/auth/register', { method: 'POST', body: fields })
    setToken(r.token); setSettings(null); setUser(r.user)
    return r.user
  }, [])

  const logout = useCallback(async () => {
    api('/auth/logout', { method: 'POST' }).catch(() => {})
    setToken(null); setUser(null)
  }, [])

  const addAppointment = useCallback(async (appt) => {
    const created = await api('/appointments', { method: 'POST', body: appt })
    setAppointments((list) => [...list, created])
    refreshPublic()
    return created
  }, [refreshPublic])

  const setStatus = useCallback(async (id, status) => {
    const updated = await api(`/appointments/${id}`, { method: 'PATCH', body: { status } })
    setAppointments((list) => list.map((a) => (a.id === id ? updated : a)))
    refreshPublic()
  }, [refreshPublic])

  const markRead = useCallback(async (ids) => {
    setNotifications((list) => list.map((n) => (!ids || ids.includes(n.id) ? { ...n, read: true } : n)))
    api('/notifications/read', { method: 'POST', body: ids ? { ids } : {} }).catch(() => {})
  }, [])

  // Configurações: atualiza a tela na hora e salva no servidor logo depois (sem uma chamada por tecla)
  const saveTimer = useRef(null)
  const pending = useRef({})
  const updateSettings = useCallback((patch) => {
    setSettings((s) => ({ ...s, ...patch }))
    pending.current = { ...pending.current, ...patch }
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      const body = pending.current
      pending.current = {}
      api('/settings', { method: 'PUT', body }).catch(() => {})
    }, 500)
  }, [])

  const updateProfile = useCallback(async (patch) => {
    const r = await api('/profile', { method: 'PUT', body: patch })
    setUser(r.user)
    refreshPublic()
  }, [refreshPublic])

  const resetDemo = useCallback(async () => {
    await api('/demo/reset', { method: 'POST' })
    setToken(null); setUser(null); setSettings(null)
    refreshPublic()
  }, [refreshPublic])

  const value = {
    user, ready, offline, site, booked, appointments, notifications, settings,
    login, register, logout, addAppointment, setStatus, markRead, updateSettings, updateProfile, resetDemo, refreshPublic,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)

// Link enviado na resposta automática do WhatsApp
export const bookingLink = () => `${window.location.origin}${window.location.pathname}#/agendar`
