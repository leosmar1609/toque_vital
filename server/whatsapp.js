// Envio de aviso no WhatsApp da profissional pelo CallMeBot (gratuito, uso pessoal).
// Só envia para o número que ativou a chave: ideal para avisar a própria profissional.
// Ativação (uma vez, pelo celular dela):
//   1. salvar o contato +34 663 59 48 46
//   2. mandar a mensagem: I allow callmebot to send me messages
//   3. o bot responde com a APIKEY → colar no painel (WhatsApp → Avisos) ou na variável CALLMEBOT_APIKEY
import { services, fromIso } from '../src/data/mock.js'
import { REGION_BY_ID } from '../src/components/body/regions.js'
import { longDate } from '../src/lib/format.js'

export const CALLMEBOT_CONTACT = '+34 663 59 48 46'
export const CALLMEBOT_ACTIVATION = 'I allow callmebot to send me messages'

/** "(11) 94942-2043" → "+5511949422043" (assume Brasil quando vier sem DDI) */
export function toIntl(phone) {
  const d = String(phone || '').replace(/\D/g, '')
  if (!d) return ''
  return `+${d.length <= 11 ? `55${d}` : d}`
}

export async function sendWhatsApp({ phone, apikey, text }) {
  const to = toIntl(phone)
  if (!to) return { ok: false, detail: 'Número de WhatsApp não informado.' }
  if (!apikey) return { ok: false, detail: 'Falta a chave (APIKEY) do CallMeBot.' }

  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(to)}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apikey)}`
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
    // A resposta é uma página HTML curta; tira as tags para ler a mensagem.
    const body = (await res.text()).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    const ok = res.ok && /queued|sent|enviad/i.test(body) && !/invalid|error/i.test(body)
    // 410/5xx = o próprio CallMeBot está fora do ar (não é problema da chave nem do número)
    if (res.status === 410 || res.status >= 500) {
      const theirs = body.replace(/^.*?Service is down \(\d+\)\s*:?\s*/i, '').slice(0, 200)
      return { ok: false, detail: `O CallMeBot está fora do ar no momento (HTTP ${res.status}). Não é problema da sua chave nem do número: tente de novo mais tarde. Aviso deles: ${theirs}` }
    }
    return { ok, detail: body.slice(0, 300) || `HTTP ${res.status}` }
  } catch (e) {
    return { ok: false, detail: `Sem conexão com o CallMeBot (${e.name === 'TimeoutError' ? 'tempo esgotado' : e.message}).` }
  }
}

/** Texto do aviso de novo agendamento (formatação do WhatsApp: *negrito*) */
export function newAppointmentText(a) {
  const s = services.find((x) => x.id === a.service)
  const date = longDate(fromIso(a.date))
  const regions = a.regions.length
    ? a.regions.map((r) => `• ${REGION_BY_ID[r.id]?.label ?? r.id} — dor ${r.intensity}/10${r.sensations?.length ? ` (${r.sensations.join(', ')})` : ''}`).join('\n')
    : 'Sem dores indicadas (sessão para relaxar)'
  return [
    '🌿 *Novo agendamento — Toque Vital*',
    '',
    `*Cliente:* ${a.client}`,
    `*WhatsApp:* ${a.phone}`,
    `*Serviço:* ${s?.title ?? a.service} (${s?.duration ?? '?'} min)`,
    `*Quando:* ${date.charAt(0).toUpperCase() + date.slice(1)}, às ${a.time}`,
    '',
    '*Onde incomoda:*',
    regions,
    ...(a.notes ? ['', `*Observações:* ${a.notes}`] : []),
    '',
    `Protocolo ${a.protocol} · confirme pelo painel.`,
  ].join('\n')
}
