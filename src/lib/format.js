export const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']

export function longDate(d) {
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`
}

// "terça, 8 de dezembro" — curto o bastante para caber no celular
export function friendlyDate(d) {
  return `${WEEKDAYS[d.getDay()].split('-')[0]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`
}

export function shortDate(d) {
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

export function isoToBr(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export const money = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const digits = (v) => v.replace(/\D/g, '')

export function maskCpf(v) {
  return digits(v).slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export function maskPhone(v) {
  const d = digits(v).slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function isValidCpf(v) {
  const c = digits(v)
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false
  const calc = (len) => {
    let sum = 0
    for (let i = 0; i < len; i++) sum += Number(c[i]) * (len + 1 - i)
    const r = (sum * 10) % 11
    return r === 10 ? 0 : r
  }
  return calc(9) === Number(c[9]) && calc(10) === Number(c[10])
}

export const isValidPhone = (v) => /^\d{10,11}$/.test(digits(v)) && Number(digits(v).slice(0, 2)) >= 11
export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export function painLevel(n) {
  if (n === 0) return { label: 'Sem dor', color: '#84a27c' }
  if (n <= 3) return { label: 'Leve', color: '#9fb36f' }
  if (n <= 6) return { label: 'Moderada', color: '#e2a85c' }
  if (n <= 8) return { label: 'Intensa', color: '#d9715a' }
  return { label: 'Muito intensa', color: '#b8473a' }
}
