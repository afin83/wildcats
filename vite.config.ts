import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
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
