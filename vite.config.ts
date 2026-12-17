import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'wildcats-local-training',
      apply: 'serve',
      async configureServer(server) {
        if (server.config.env.VITE_LIVE_CLUB === 'true') {
          const { localClub } = await import('./server/local-club.js')
          server.middlewares.use(localClub)
          return
        }
        const env = loadEnv(server.config.mode, server.config.envDir, ['TRAINING_', 'VITE_SUPABASE_URL'])
        const { localTrainingHandler } = await import('./server/training.js')
        for (const action of ['details', 'unlock', 'forget', 'photo']) {
          server.middlewares.use('/api/training/' + action, localTrainingHandler(action, env))
        }
      },
    },
    {
      name: 'wildcats-local-contact',
      apply: 'serve',
      configureServer(server) {
        const env = loadEnv(server.config.mode, server.config.envDir, 'CONTACT_')
        server.middlewares.use('/api/contact-email', (request, response, next) => {
          if (!('method' in request) || request.method !== 'POST' || !('url' in request)) return next()
          const topic = String(request.url).match(/^\/(general|uniforms|sponsorships)$/)?.[1]
          if (!topic) return next()
          const email = env[`CONTACT_${topic.toUpperCase()}_EMAIL`]
          if (!email || !/^[a-z0-9._+-]+@capalabawildcats\.com\.au$/i.test(email)) {
            response.writeHead(503)
            response.end()
            return
          }
          response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          response.end(JSON.stringify({ email }))
        })
      },
    },
    {
      name: 'wildcats-design-system-preview',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          if (!('method' in request) || (request.method !== 'GET' && request.method !== 'HEAD')) return next()

          if ('url' in request && typeof request.url === 'string' && /^\/designsystem(?:\/|\?|$)/.test(request.url)) {
            request.url = '/design-system-preview/index.html'
          }

          next()
        })
      },
    },
  ],
})
