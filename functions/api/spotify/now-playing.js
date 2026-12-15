let token, expires = 0, retry = 0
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

async function readSpotify(env) {
  try {
    if (!token || expires <= Date.now()) {
      await authorize(env)
    }
    const response = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(5000)
    })
    if (response.status === 204) return null
    if (response.status === 401) expires = 0
    if (response.status === 429) retry = Date.now() + (Number(response.headers.get('Retry-After')) || 30) * 1000
    if (!response.ok) return undefined
    const { item, progress_ms, is_playing } = await response.json()
    if (item?.type !== 'track' || item.is_local || !item.id) return null
    return {
      title: item.name, artist: item.artists.map(a => a.name).join(', '),
      url: 'https://open.spotify.com/track/' + item.id,
      image: item.album?.images?.[1]?.url || item.album?.images?.[0]?.url,
      position: progress_ms, duration: item.duration_ms, playing: is_playing
    }
  } catch {
    retry = Date.now() + 30000
    return undefined
  }
}

const ttl = 5
const inFlight = new Map()

// Only share sanitized playback data. Never cache Spotify credentials or errors.
async function snapshot(key, env) {
  try {
    const hit = await caches.default.match(key)
    if (hit) {
      const saved = await hit.json()
      const age = Date.now() - saved.at
      if (age >= 0 && age < ttl * 1000) return saved
    }
  } catch {
    // Cache access is optional in local development and preview environments.
  }
  if (Date.now() < retry) return
  const track = await readSpotify(env)
  if (track === undefined) return
  const saved = { at: Date.now(), track }
  try {
    await caches.default.put(key, Response.json(saved, {
      headers: { 'Cache-Control': 'public, max-age=' + ttl }
    }))
  } catch {
    // A failed cache write must not interrupt playback updates.
  }
  return saved
}

export async function onRequestGet({ request, env }) {
  const key = new URL('/api/spotify/now-playing?cache=playback-v1', request.url).href
  // Coalesce concurrent misses within this Worker instance.
  if (!inFlight.has(key)) {
    inFlight.set(key, snapshot(key, env).finally(() => inFlight.delete(key)))
  }
  const saved = await inFlight.get(key)
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
  if (!saved) return Response.json({ unavailable: true }, { status: 503, headers })

  const { track, at } = saved
  if (track?.playing && Number.isFinite(track.position) && Number.isFinite(track.duration)) {
    const position = Math.min(track.duration, track.position + Math.max(0, Date.now() - at))
    return Response.json({ ...track, position }, { headers })
  }
  return Response.json(track, { headers })
}
