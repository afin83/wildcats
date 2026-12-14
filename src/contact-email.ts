const endpoint = '/api/contact-email'
export const contactEnabled = import.meta.env.PROD && import.meta.env.VITE_CONTACT_ENABLED === 'true'
export const topics = {
  general: 'General',
  uniforms: 'Uniforms',
  sponsorships: 'Sponsorships',
}
export type Topic = keyof typeof topics

const protection = contactEnabled
  ? import('botid/client/core').then(({ initBotId }) => {
      initBotId({ protect: [{ path: endpoint, method: 'POST', advancedOptions: { checkLevel: 'basic' } }] })
      return true
    }).catch(() => false)
  : null

export async function revealEmail(topic: Topic) {
  if (!import.meta.env.DEV && (!protection || !await protection)) throw new Error('Email unavailable')

  const response = await fetch(import.meta.env.DEV ? `${endpoint}/${topic}` : endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error('Email unavailable')
  const { email } = await response.json()
  if (typeof email !== 'string' || !email) throw new Error('Email unavailable')
  return email
}
