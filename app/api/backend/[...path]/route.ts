import type { NextRequest } from 'next/server'

const BACKEND_URL = process.env.BACKEND_URL ?? 'https://buddy-quest-game.onrender.com'

// FastAPI declares these collection routes with a trailing slash (`/tasks/`).
// The bare form (`POST /tasks`) belongs to the backend's HTML form routes, so the
// slash must reach the backend intact. Next strips it from incoming paths.
const COLLECTION_ROUTES = new Set(['tasks', 'friends', 'leaderboard'])

const HOP_BY_HOP = ['host', 'connection', 'content-length', 'accept-encoding']

async function proxy(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const joined = path.join('/')
  const target = `${BACKEND_URL}/${joined}${COLLECTION_ROUTES.has(joined) ? '/' : ''}${request.nextUrl.search}`

  const headers = new Headers(request.headers)
  for (const name of HOP_BY_HOP) headers.delete(name)

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
      cache: 'no-store',
    })
    const responseHeaders = new Headers(upstream.headers)
    for (const name of ['content-encoding', 'content-length', 'transfer-encoding', 'connection']) {
      responseHeaders.delete(name)
    }
    return new Response(upstream.status === 204 ? null : upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    })
  } catch {
    return Response.json({ detail: 'Could not reach the Buddy Quest API.' }, { status: 502 })
  }
}

export const GET = proxy
export const POST = proxy
export const PUT = proxy
export const PATCH = proxy
export const DELETE = proxy
