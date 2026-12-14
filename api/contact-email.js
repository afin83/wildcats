import { checkBotId } from 'botid/server'

export default async function contactEmail(request, response) {
  response.setHeader('Cache-Control', 'private, no-store')
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).end()
  }

  // Never return club addresses locally or without an explicit opt-in.
  if (process.env.VITE_CONTACT_ENABLED !== 'true' || process.env.VERCEL_ENV !== 'production') {
    return response.status(503).end()
  }

  const inboxes = new Map([
    ['general', process.env.CONTACT_GENERAL_EMAIL],
    ['uniforms', process.env.CONTACT_UNIFORMS_EMAIL],
    ['sponsorships', process.env.CONTACT_SPONSORSHIPS_EMAIL],
  ])
  const email = inboxes.get(request.body?.topic)
  if (!email || !/^[a-z0-9._+-]+@capalabawildcats\.com\.au$/i.test(email)) return response.status(400).end()

  try {
    const result = await checkBotId({
      advancedOptions: { headers: request.headers, checkLevel: 'basic' },
    })
    if (result.isBot || !result.isHuman || result.bypassed) return response.status(403).end()
    return response.status(200).json({ email })
  } catch {
    return response.status(503).end()
  }
}
