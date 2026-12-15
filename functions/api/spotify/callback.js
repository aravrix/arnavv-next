export async function onRequestGet({ request, env }) {
  const {
    SPOTIFY_CLIENT_ID: id,
    SPOTIFY_CLIENT_SECRET: secret,
    SPOTIFY_REDIRECT_URI: uri
  } = env

  const url = new URL(request.url)
  const q = url.searchParams

  const headers = new Headers({
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Security-Policy':
      "default-src 'none'; frame-ancestors 'none'"
  })

  const reply = (text, status = 200) =>
    new Response(text, { status, headers })

  if (env.SPOTIFY_REFRESH_TOKEN) {
    return reply('Setup complete.')
  }

  if (!id || !secret || uri !== url.origin + url.pathname) {
    return reply(
      'Check the three Spotify variables and callback URL.',
      500
    )
  }

  const cookie = '__Host-spotifyState'
  const flags = 'Path=/; Secure; HttpOnly; SameSite=Lax'

  if (!url.search) {
    const state = crypto.randomUUID()

    headers.set(
      'Set-Cookie',
      cookie + '=' + state + '; Max-Age=600; ' + flags
    )

    const params = new URLSearchParams({
      client_id: id,
      response_type: 'code',
      redirect_uri: uri,
      scope: 'user-read-currently-playing',
      state
    })

    headers.set(
      'Location',
      'https://accounts.spotify.com/authorize?' + params
    )

    return reply('', 302)
  }

  const state = q.get('state')

  const cookies = (
    request.headers.get('Cookie') || ''
  ).split(/;\s*/)

  if (!state || !cookies.includes(cookie + '=' + state)) {
    return reply('Invalid or expired session. Restart setup.', 403)
  }

  headers.set(
    'Set-Cookie',
    cookie + '=; Max-Age=0; ' + flags
  )

  const code = q.get('code')

  if (!code || q.has('error')) {
    return reply('Authorization cancelled.', 400)
  }

  try {
    const res = await fetch(
      'https://accounts.spotify.com/api/token',
      {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + btoa(id + ':' + secret)
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: uri
        })
      }
    )

    const data = await res.json()

    if (res.ok && data.refresh_token) {
      return reply(data.refresh_token)
    }

  } catch {}

  return reply(
    'Token exchange failed. Check settings and restart setup.',
    502
  )
}
