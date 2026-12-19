import assets from 'lockin-web-assets'
import { handleMcp } from './mcp.js'
import { listExercises } from './catalog.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/exercise-mcp') return handleMcp(request, env)

    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response('Method not allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      })
    }
    if (pathname === '/api/exercises') {
      const exercises = await listExercises(env.DB)
      return new Response(
        request.method === 'HEAD' ? null : JSON.stringify({ exercises }),
        {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
          },
        },
      )
    }

    const asset = assets[pathname === '/' ? '/index.html' : pathname]
    if (!asset) return new Response('Not found', { status: 404 })

    const { data, type } = asset
    return new Response(
      request.method === 'HEAD'
        ? null
        : Uint8Array.from(atob(data), (character) => character.charCodeAt(0)),
      {
        headers: {
          'Content-Type': type,
          'Cache-Control': pathname.startsWith('/assets/')
            ? 'public, max-age=31536000, immutable'
            : 'no-cache',
          'X-Content-Type-Options': 'nosniff',
        },
      },
    )
  },
}
