// Only accept a team ID and proof of an existing session. Never accept object paths.
import postgres from 'npm:postgres@3.4.7'

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 1, idle_timeout: 10 })
const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
const deny = () => new Response(null, { status: 404, headers })

Deno.serve(async request => {
  if (request.method !== 'POST' || Number(request.headers.get('content-length') ?? Infinity) > 256) return deny()
  try {
    const { team, session } = await request.json()
    if (typeof team !== 'string' || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(team)
      || typeof session !== 'string' || !/^[\w-]{43}$/.test(session)) return deny()
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(session)))
    const [{ path }] = await sql`select wildcats_training.photo(${team},${digest}) as path`
    if (!path) return deny()
    const key = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!key) return deny()
    const auth: Record<string,string> = { apikey: key }
    if (!key.startsWith('sb_secret_')) auth.Authorization = 'Bearer ' + key
    const url = new URL('/storage/v1/object/authenticated/hall-of-fame-photos/' + path, Deno.env.get('SUPABASE_URL'))
    const image = await fetch(url, { headers: auth, redirect: 'error' })
    const type = image.headers.get('content-type')
    if (!image.ok || !type || !['image/jpeg','image/png','image/webp'].includes(type)) return deny()
    return new Response(image.body, { headers: { ...headers, 'Content-Type': type } })
  } catch {
    return deny()
  }
})
