let token, expires = 0, pending, retry = 0
async function authorize(env) {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = env
  if (!id || !secret || !refresh) throw Error('Missing settings')
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + btoa(id + ':' + secret) },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
    signal: AbortSignal.timeout(5000)
  })
  if (!res.ok) throw Error('Authorization failed')
  const data = await res.json()
  if (!data.access_token) throw Error('Missing token')
  expires = Date.now() + (data.expires_in - 60) * 1000
  token = data.access_token
}

export async function onRequestGet({ env }) {
  const send = (data, status = 200) => Response.json(data, {
    status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
  })
  if (Date.now() < retry) return send({ unavailable: true }, 503)
  try {
    if (!token || expires <= Date.now()) {
      pending ||= authorize(env).finally(() => { pending = undefined })
      await pending
    }
    const response = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(5000)
    })
    if (response.status === 204) return send(null)
    if (response.status === 401) expires = 0
    if (response.status === 429) retry = Date.now() + (Number(response.headers.get('Retry-After')) || 30) * 1000
    if (!response.ok) return send({ unavailable: true }, 503)
    const { item, progress_ms, is_playing } = await response.json()
    if (item?.type !== 'track' || item.is_local || !item.id) return send(null)
    return send({
      title: item.name, artist: item.artists.map(a => a.name).join(', '),
      url: 'https://open.spotify.com/track/' + item.id,
      image: item.album?.images?.[1]?.url || item.album?.images?.[0]?.url,
      position: progress_ms, duration: item.duration_ms, playing: is_playing
    })
  } catch {
    retry = Date.now() + 30000
    return send({ unavailable: true }, 503)
  }
}
